import data from "@emoji-mart/data";
import Picker from "@emoji-mart/react";
import { useEffect, type RefObject } from "react";

interface EmojiPickerProps {
  onSelect: (emoji: string) => void;
  onClose: () => void;
  triggerRef?: RefObject<HTMLElement | null>;
}

interface EmojiSelectData {
  native?: string;
}

export default function EmojiPicker({
  onSelect,
  onClose,
  triggerRef,
}: EmojiPickerProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  const handleClickOutside = (event: MouseEvent) => {
    const target = event.target;
    if (target instanceof Node && triggerRef?.current?.contains(target)) {
      return;
    }
    onClose();
  };

  return (
    <div className="rounded-2xl shadow-lg bg-white">
      <Picker
        data={data}
        set="native"
        theme="light"
        previewPosition="none"
        navPosition="none"
        skinTonePosition="search"
        perLine={8}
        emojiSize={20}
        emojiButtonSize={36}
        maxFrequentRows={1}
        autoFocus={false}
        onEmojiSelect={(emoji: EmojiSelectData) => {
          if (emoji.native) {
            onSelect(emoji.native);
          }
        }}
        onClickOutside={handleClickOutside}
      />
    </div>
  );
}
