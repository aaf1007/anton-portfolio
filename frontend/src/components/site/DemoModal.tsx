import { Dialog } from "radix-ui";

export default function DemoModal({
  title,
  src,
  onClose,
}: {
  title: string;
  src: string;
  onClose: () => void;
}) {
  return (
    <Dialog.Root
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="ink-demo-overlay">
          <Dialog.Content className="ink-demo-modal" aria-describedby={undefined}>
            <div className="ink-demo-head">
              <Dialog.Title>{title} · demo</Dialog.Title>
              <Dialog.Close className="ink-demo-close">close</Dialog.Close>
            </div>
            <video src={src} controls autoPlay playsInline preload="metadata" />
          </Dialog.Content>
        </Dialog.Overlay>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
