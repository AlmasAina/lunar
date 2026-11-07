"use client";
import { ChatWidget } from "@/components/chat/ChatWidget";
import { WhatsAppFloating } from "./WhatsAppButton";

export function FloatingActions(props: {
  chatEnabled: boolean; welcome: string; suggestions: string[];
  whatsappEnabled: boolean; whatsappNumber: string; whatsappMessage: string;
}) {
  const showWa = props.whatsappEnabled && !!props.whatsappNumber;
  if (!props.chatEnabled && !showWa) return null;
  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      {showWa && <WhatsAppFloating number={props.whatsappNumber} message={props.whatsappMessage} />}
      {props.chatEnabled && <ChatWidget welcome={props.welcome} suggestions={props.suggestions} whatsappNumber={props.whatsappNumber} whatsappEnabled={props.whatsappEnabled} />}
    </div>
  );
}
