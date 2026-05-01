import { Link } from "lucide-react";
import React from "react";

export default function ConversationItem(
    { chat, onDelete }: 
    { chat: any; onDelete: (id: string) => void }
) {
    const [isDeleting, setIsDeleting] = React.useState(false);

    const handleDelete = async (e: React.FormEvent) => {
        e.preventDefault();
        if (isDeleting) return; // Prevent multiple clicks
        setIsDeleting(true);
        try {
            const res = await fetch(`/api/chat/delete?id=${chat.id}`, { method: 'POST' });
            if (res.ok) {
                onDelete(chat.id);
            } else {
                console.error('Failed to delete chat');
            }
        } catch (error) {
            console.error('Error deleting chat:', error);
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <div key={chat.id} className="flex items-center justify-between p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
            <Link href={`/chat?id=${chat.id}`} className="flex-1">
                <div className="font-medium truncate">{chat.title || 'Untitled Chat'}</div>
                <div className="text-xs text-[#7aa49c]">
                {new Date(chat.updatedAt).toLocaleString()}
                </div>
            </Link>

            <form
                onClick={handleDelete}
                method="POST" action={`/api/chat/delete?id=${chat.id}`} className="ml-2">
                <button
                    type="submit"
                    className="text-red-500 hover:text-red-700"
                    title="Delete chat"
                    disabled={isDeleting}
                    >
                    🗑️
                </button>
            </form>
        </div>
    );
}