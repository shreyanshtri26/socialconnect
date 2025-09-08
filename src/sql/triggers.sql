-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Function to update profile counts
CREATE OR REPLACE FUNCTION update_profile_counts()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_TABLE_NAME = 'follows' THEN
        IF TG_OP = 'INSERT' THEN
            -- Increment following count for follower
            UPDATE public.profiles 
            SET following_count = following_count + 1 
            WHERE id = NEW.follower;
            
            -- Increment followers count for following
            UPDATE public.profiles 
            SET followers_count = followers_count + 1 
            WHERE id = NEW.following;
            
            RETURN NEW;
        ELSIF TG_OP = 'DELETE' THEN
            -- Decrement following count for follower
            UPDATE public.profiles 
            SET following_count = following_count - 1 
            WHERE id = OLD.follower;
            
            -- Decrement followers count for following
            UPDATE public.profiles 
            SET followers_count = followers_count - 1 
            WHERE id = OLD.following;
            
            RETURN OLD;
        END IF;
    ELSIF TG_TABLE_NAME = 'posts' THEN
        IF TG_OP = 'INSERT' THEN
            -- Increment posts count
            UPDATE public.profiles 
            SET posts_count = posts_count + 1 
            WHERE id = NEW.author;
            
            RETURN NEW;
        ELSIF TG_OP = 'DELETE' THEN
            -- Decrement posts count
            UPDATE public.profiles 
            SET posts_count = posts_count - 1 
            WHERE id = OLD.author;
            
            RETURN OLD;
        END IF;
    END IF;
    
    RETURN NULL;
END;
$$ language 'plpgsql';

-- Function to update post counts (likes, comments)
CREATE OR REPLACE FUNCTION update_post_counts()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_TABLE_NAME = 'likes' THEN
        IF TG_OP = 'INSERT' THEN
            -- Increment like count
            UPDATE public.posts 
            SET like_count = like_count + 1 
            WHERE id = NEW.post_id;
            
            RETURN NEW;
        ELSIF TG_OP = 'DELETE' THEN
            -- Decrement like count
            UPDATE public.posts 
            SET like_count = like_count - 1 
            WHERE id = OLD.post_id;
            
            RETURN OLD;
        END IF;
    ELSIF TG_TABLE_NAME = 'comments' THEN
        IF TG_OP = 'INSERT' THEN
            -- Increment comment count
            UPDATE public.posts 
            SET comment_count = comment_count + 1 
            WHERE id = NEW.post_id;
            
            RETURN NEW;
        ELSIF TG_OP = 'DELETE' THEN
            -- Decrement comment count
            UPDATE public.posts 
            SET comment_count = comment_count - 1 
            WHERE id = OLD.post_id;
            
            RETURN OLD;
        END IF;
    END IF;
    
    RETURN NULL;
END;
$$ language 'plpgsql';

-- Function to create notifications
CREATE OR REPLACE FUNCTION create_notification()
RETURNS TRIGGER AS $$
DECLARE
    notification_message TEXT;
    sender_username TEXT;
    post_author UUID;
BEGIN
    -- Get sender username
    SELECT username INTO sender_username FROM public.profiles WHERE id = NEW.sender;
    
    IF TG_TABLE_NAME = 'follows' THEN
        notification_message := sender_username || ' started following you';
        
        INSERT INTO public.notifications (recipient, sender, notification_type, message)
        VALUES (NEW.following, NEW.follower, 'follow', notification_message);
        
    ELSIF TG_TABLE_NAME = 'likes' THEN
        -- Get post author
        SELECT author INTO post_author FROM public.posts WHERE id = NEW.post_id;
        
        -- Only notify if someone else liked the post
        IF post_author != NEW.user_id THEN
            notification_message := sender_username || ' liked your post';
            
            INSERT INTO public.notifications (recipient, sender, notification_type, post_id, message)
            VALUES (post_author, NEW.user_id, 'like', NEW.post_id, notification_message);
        END IF;
        
    ELSIF TG_TABLE_NAME = 'comments' THEN
        -- Get post author
        SELECT author INTO post_author FROM public.posts WHERE id = NEW.post_id;
        
        -- Only notify if someone else commented on the post
        IF post_author != NEW.author THEN
            notification_message := sender_username || ' commented on your post';
            
            INSERT INTO public.notifications (recipient, sender, notification_type, post_id, message)
            VALUES (post_author, NEW.author, 'comment', NEW.post_id, notification_message);
        END IF;
    END IF;
    
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers
CREATE TRIGGER update_profiles_updated_at 
    BEFORE UPDATE ON public.profiles 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_posts_updated_at 
    BEFORE UPDATE ON public.posts 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_comments_updated_at 
    BEFORE UPDATE ON public.comments 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Profile counts triggers
CREATE TRIGGER update_follow_counts 
    AFTER INSERT OR DELETE ON public.follows 
    FOR EACH ROW EXECUTE FUNCTION update_profile_counts();

CREATE TRIGGER update_post_counts_trigger 
    AFTER INSERT OR DELETE ON public.posts 
    FOR EACH ROW EXECUTE FUNCTION update_profile_counts();

-- Post counts triggers
CREATE TRIGGER update_like_counts 
    AFTER INSERT OR DELETE ON public.likes 
    FOR EACH ROW EXECUTE FUNCTION update_post_counts();

CREATE TRIGGER update_comment_counts 
    AFTER INSERT OR DELETE ON public.comments 
    FOR EACH ROW EXECUTE FUNCTION update_post_counts();

-- Notification triggers
CREATE TRIGGER create_follow_notification 
    AFTER INSERT ON public.follows 
    FOR EACH ROW EXECUTE FUNCTION create_notification();

CREATE TRIGGER create_like_notification 
    AFTER INSERT ON public.likes 
    FOR EACH ROW EXECUTE FUNCTION create_notification();

CREATE TRIGGER create_comment_notification 
    AFTER INSERT ON public.comments 
    FOR EACH ROW EXECUTE FUNCTION create_notification();
