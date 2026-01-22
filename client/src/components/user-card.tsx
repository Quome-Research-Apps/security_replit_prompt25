import { UserPlus, Check, X, MessageSquare } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import type { User, Connection } from "@shared/schema";

interface UserCardProps {
  user: User;
  connectionStatus?: 'none' | 'pending' | 'connected' | 'received';
  mutualConnections?: number;
  onConnect?: (userId: string) => void;
  onAccept?: (userId: string) => void;
  onDecline?: (userId: string) => void;
  onMessage?: (userId: string) => void;
  compact?: boolean;
}

export function UserCard({ 
  user, 
  connectionStatus = 'none',
  mutualConnections = 0,
  onConnect, 
  onAccept,
  onDecline,
  onMessage,
  compact = false 
}: UserCardProps) {
  const initials = `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`;

  if (compact) {
    return (
      <div className="flex items-center gap-3 p-2 hover-elevate rounded-md" data-testid={`user-compact-${user.id}`}>
        <Link href={`/profile/${user.id}`}>
          <Avatar className="h-10 w-10 cursor-pointer">
            <AvatarImage src={user.profilePhoto || undefined} />
            <AvatarFallback className="bg-primary text-primary-foreground text-sm">
              {initials}
            </AvatarFallback>
          </Avatar>
        </Link>
        <div className="flex-1 min-w-0">
          <Link href={`/profile/${user.id}`}>
            <h4 className="font-medium text-sm hover:underline line-clamp-1">{user.firstName} {user.lastName}</h4>
          </Link>
          <p className="text-xs text-muted-foreground line-clamp-1">{user.headline}</p>
        </div>
        {connectionStatus === 'none' && (
          <Button size="sm" variant="outline" onClick={() => onConnect?.(user.id)} data-testid={`button-connect-${user.id}`}>
            <UserPlus className="h-4 w-4" />
          </Button>
        )}
      </div>
    );
  }

  return (
    <Card data-testid={`user-card-${user.id}`}>
      <div className="h-16 bg-gradient-to-r from-primary/20 to-primary/10 rounded-t-lg" />
      <CardContent className="pt-0 -mt-8">
        <div className="flex flex-col items-center text-center">
          <Link href={`/profile/${user.id}`}>
            <Avatar className="h-16 w-16 border-4 border-card cursor-pointer" data-testid={`user-avatar-${user.id}`}>
              <AvatarImage src={user.profilePhoto || undefined} />
              <AvatarFallback className="bg-primary text-primary-foreground text-lg">
                {initials}
              </AvatarFallback>
            </Avatar>
          </Link>
          <Link href={`/profile/${user.id}`}>
            <h3 className="font-semibold mt-2 hover:underline" data-testid={`user-name-${user.id}`}>
              {user.firstName} {user.lastName}
            </h3>
          </Link>
          <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
            {user.headline || 'Professional'}
          </p>
          {mutualConnections > 0 && (
            <p className="text-xs text-muted-foreground mt-1">
              {mutualConnections} mutual connection{mutualConnections !== 1 ? 's' : ''}
            </p>
          )}
          <div className="flex gap-2 mt-4 w-full">
            {connectionStatus === 'none' && (
              <Button 
                className="flex-1" 
                onClick={() => onConnect?.(user.id)}
                data-testid={`button-connect-${user.id}`}
              >
                <UserPlus className="h-4 w-4 mr-2" />
                Connect
              </Button>
            )}
            {connectionStatus === 'pending' && (
              <Button className="flex-1" variant="secondary" disabled>
                Pending
              </Button>
            )}
            {connectionStatus === 'received' && (
              <>
                <Button 
                  className="flex-1" 
                  onClick={() => onAccept?.(user.id)}
                  data-testid={`button-accept-${user.id}`}
                >
                  <Check className="h-4 w-4 mr-1" />
                  Accept
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => onDecline?.(user.id)}
                  data-testid={`button-decline-${user.id}`}
                >
                  <X className="h-4 w-4" />
                </Button>
              </>
            )}
            {connectionStatus === 'connected' && (
              <Button 
                variant="outline" 
                className="flex-1"
                onClick={() => onMessage?.(user.id)}
                data-testid={`button-message-${user.id}`}
              >
                <MessageSquare className="h-4 w-4 mr-2" />
                Message
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
