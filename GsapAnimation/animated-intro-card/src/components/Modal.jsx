import { useRef, useLayoutEffect } from "react";
import gsap from "gsap";

function Modal({ isOpen, onClose, reducedMotion }) {
  const dialogRef = useRef(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;

    if (!isOpen) {
      if (dialog.open) dialog.close();
      return;
    }

    if (!dialog.open) dialog.showModal();

    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from(".modal-content", {
        scale: 0.8,
        y: 40,
        opacity: 0,
        duration: 0.4,
        ease: "power2.out",
      });
    }, dialog);

    return () => ctx.revert();
  }, [isOpen, reducedMotion]);

  return (
    <dialog
      className="contact-modal"
      ref={dialogRef}
      aria-labelledby="contact-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div className="modal-content">
        <h2 id="contact-title">
          Let's Connect.
        </h2>

        <p>
          Interested in working together?
          Feel free to get in touch.
        </p>

        <button
          className="btn btn-primary"
          onClick={onClose}
        >
          Close
        </button>
      </div>
    </dialog>
  );
}

export default Modal;