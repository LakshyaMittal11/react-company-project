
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
        y: 30,
        opacity: 0,
        duration: 0.4,
        ease: "power2.out",
      });
    }, dialogRef);

    return () => ctx.revert();
  }, [isOpen, reducedMotion]);

  function handleClose() {
    if (reducedMotion) {
      onClose();
      return;
    }

    const content =
      dialogRef.current.querySelector(".modal-content");

    gsap.to(content, {
      scale: 0.8,
      opacity: 0,
      duration: 0.25,
      overwrite: true,

      onComplete: () => {
        gsap.set(content, {
          clearProps: "transform,opacity",
        });

        onClose();
      },
    });
  }

  return (
    <dialog
      className="story-modal"
      ref={dialogRef}
      aria-labelledby="modal-title"
      onCancel={(event) => {
        event.preventDefault();
        handleClose();
      }}
    >
      <div className="modal-content">
        <h2 id="modal-title">Welcome to Motion.</h2>

        <p>
          You have completed the scroll story.
        </p>

        <button
          className="story-btn"
          onClick={handleClose}
        >
          Close
        </button>
      </div>
    </dialog>
  );
}

export default Modal;
