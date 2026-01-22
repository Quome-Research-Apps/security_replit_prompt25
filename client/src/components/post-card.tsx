import { Heart, MessageCircle, Share2, MoreHorizontal, ThumbsUp } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import type { PostWithAuthor } from "@shared/schema";

interface PostCardProps {
  post: PostWithAuthor;
  onLike?: (postId: string) => void;
  onComment?: (postId: string) => void;
}

export function PostCard({ post, onLike, onComment }: PostCardProps) {
  const author = post.author;
  const timeAgo = getTimeAgo(post.postedDate || new Date().toISOString());

  return (
    <Card data-testid={`post-card-${post.id}`}>
      <CardHeader className="flex flex-row items-start gap-3 pb-3">
        <Link href={`/profile/${post.authorId}`}>
          <Avatar className="h-12 w-12 cursor-pointer" data-testid={`post-avatar-${post.id}`}>
            <AvatarImage src={author?.profilePhoto || undefined} />
            <AvatarFallback className="bg-primary text-primary-foreground">
              {author ? `${author.firstName?.[0] || ''}${author.lastName?.[0] || ''}` : 'U'}
            </AvatarFallback>
          </Avatar>
        </Link>
        <div className="flex-1 min-w-0">
          <Link href={`/profile/${post.authorId}`}>
            <h4 className="font-semibold text-sm hover:underline cursor-pointer" data-testid={`post-author-${post.id}`}>
              {author ? `${author.firstName} ${author.lastName}` : 'Unknown User'}
            </h4>
          </Link>
          <p className="text-xs text-muted-foreground line-clamp-1">
            {author?.headline || 'Professional'}
          </p>
          <p className="text-xs text-muted-foreground">{timeAgo}</p>
        </div>
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent className="pb-3">
        <p className="text-sm whitespace-pre-wrap" data-testid={`post-content-${post.id}`}>{post.content}</p>
        {post.imageUrl && (
          <img 
            src={post.imageUrl} 
            alt="Post attachment" 
            className="mt-3 rounded-lg w-full object-cover max-h-96"
            data-testid={`post-image-${post.id}`}
          />
        )}
      </CardContent>
      <CardFooter className="flex flex-col gap-2 pt-0">
        <div className="flex items-center justify-between w-full text-xs text-muted-foreground px-1">
          <span data-testid={`post-likes-${post.id}`}>
            {parseInt(post.likeCount || "0") > 0 && `${post.likeCount} likes`}
          </span>
          <span data-testid={`post-comments-${post.id}`}>
            {parseInt(post.commentCount || "0") > 0 && `${post.commentCount} comments`}
          </span>
        </div>
        <div className="border-t w-full pt-2">
          <div className="flex items-center justify-around">
            <Button 
              variant="ghost" 
              className={`flex-1 gap-2 ${post.liked ? 'text-primary' : ''}`}
              onClick={() => onLike?.(post.id)}
              data-testid={`button-like-${post.id}`}
            >
              <ThumbsUp className={`h-4 w-4 ${post.liked ? 'fill-current' : ''}`} />
              <span className="text-sm">Like</span>
            </Button>
            <Button 
              variant="ghost" 
              className="flex-1 gap-2"
              onClick={() => onComment?.(post.id)}
              data-testid={`button-comment-${post.id}`}
            >
              <MessageCircle className="h-4 w-4" />
              <span className="text-sm">Comment</span>
            </Button>
            <Button variant="ghost" className="flex-1 gap-2" data-testid={`button-share-${post.id}`}>
              <Share2 className="h-4 w-4" />
              <span className="text-sm">Share</span>
            </Button>
          </div>
        </div>
      </CardFooter>
    </Card>
  );
}

function getTimeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m`;
  if (diffHours < 24) return `${diffHours}h`;
  if (diffDays < 7) return `${diffDays}d`;
  return date.toLocaleDateString();
}
