import { NextRequest } from "next/server";
import { subClient } from "@/lib/redis";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
    const encoder = new TextEncoder();

    const stream = new ReadableStream({
        async start(controller) {
            const channel = "admin_messages";

            const onMessage = (chan: string, msg: string) => {
                if (chan === channel) {
                    controller.enqueue(encoder.encode(`data: ${msg}\n\n`));
                }
            };

            await subClient.subscribe(channel);
            subClient.on("message", onMessage);

            // Keep connection alive
            const keepAlive = setInterval(() => {
                controller.enqueue(encoder.encode(": keepalive\n\n"));
            }, 30000);

            req.signal.addEventListener("abort", () => {
                clearInterval(keepAlive);
                subClient.unsubscribe(channel);
                subClient.off("message", onMessage);
            });
        },
    });

    return new Response(stream, {
        headers: {
            "Content-Type": "text/event-stream",
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
        },
    });
}
