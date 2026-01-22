import { useState } from "react";
import { Image, FileText, Calendar, BarChart2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import type { User } from "@shared/schema";

interface CreatePostProps {
  currentUser?: User | null;
  onSubmit?: (content: string, imageUrl?: string) => void;
  isPending?: boolean;
}

export function CreatePost({ currentUser, onSubmit, isPending }: CreatePostProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [content, setContent] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  const handleSubmit = () => {
    if (content.trim()) {
      onSubmit?.(content.trim(), imageUrl || undefined);
      setContent("");
      setImageUrl("");
      setIsOpen(false);
    }
  };

  const initials = currentUser 
    ? `${currentUser.firstName?.[0] || ''}${currentUser.lastName?.[0] || ''}`
    : 'U';

  return (
    <>
      <Card data-testid="create-post-card">
        <CardContent className="pt-4">
          <div className="flex items-center gap-3">
            <Avatar className="h-12 w-12">
              <AvatarImage src={currentUser?.profilePhoto || undefined} />
              <AvatarFallback className="bg-primary text-primary-foreground">
                {initials}
              </AvatarFallback>
            </Avatar>
            <button
              onClick={() => setIsOpen(true)}
              className="flex-1 text-left px-4 py-3 rounded-full border bg-secondary text-muted-foreground text-sm hover-elevate"
              data-testid="button-start-post"
            >
              Start a post...
            </button>
          </div>
          <div className="flex items-center justify-around mt-4 pt-2 border-t">
            <Button variant="ghost" className="flex-1 gap-2" onClick={() => setIsOpen(true)}>
              <Image className="h-5 w-5 text-blue-500" />
              <span className="text-sm hidden sm:inline">Photo</span>
            </Button>
            <Button variant="ghost" className="flex-1 gap-2" onClick={() => setIsOpen(true)}>
              <FileText className="h-5 w-5 text-orange-500" />
              <span className="text-sm hidden sm:inline">Article</span>
            </Button>
            <Button variant="ghost" className="flex-1 gap-2" onClick={() => setIsOpen(true)}>
              <Calendar className="h-5 w-5 text-amber-500" />
              <span className="text-sm hidden sm:inline">Event</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Create a post</DialogTitle>
          </DialogHeader>
          <div className="flex items-start gap-3 py-4">
            <Avatar className="h-12 w-12">
              <AvatarImage src={currentUser?.profilePhoto || undefined} />
              <AvatarFallback className="bg-primary text-primary-foreground">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <p className="font-medium text-sm">
                {currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : 'User'}
              </p>
              <p className="text-xs text-muted-foreground">{currentUser?.headline}</p>
            </div>
          </div>
          <Textarea
            placeholder="What do you want to talk about?"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="min-h-[150px] border-0 resize-none text-base focus-visible:ring-0"
            data-testid="textarea-post-content"
          />
          <DialogFooter className="flex-row justify-between sm:justify-between">
            <div className="flex gap-2">
              <Button variant="ghost" size="icon">
                <Image className="h-5 w-5 text-muted-foreground" />
              </Button>
            </div>
            <Button 
              onClick={handleSubmit}
              disabled={!content.trim() || isPending}
              data-testid="button-submit-post"
            >
              {isPending ? 'Posting...' : 'Post'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
