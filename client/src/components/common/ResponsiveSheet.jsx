import React from "react";
import { Modal, Offcanvas } from "react-bootstrap";
import { useIsMobile } from "../../hooks/useMediaQuery";

/**
 * A bottom sheet on phones, a centered dialog on tablet/desktop.
 *
 * <ResponsiveSheet show onHide title="Place bet" footer={<Buttons/>}>
 *   ...body
 * </ResponsiveSheet>
 *
 * `static` keeps it open on backdrop click (use while a request is running).
 */
const ResponsiveSheet = ({
  show,
  onHide,
  title,
  children,
  footer,
  size,
  static: isStatic = false,
  bodyClassName = "",
}) => {
  const isMobile = useIsMobile();

  if (isMobile) {
    return (
      <Offcanvas
        show={show}
        onHide={onHide}
        placement="bottom"
        className="kx-sheet"
        backdrop={isStatic ? "static" : true}
        aria-labelledby="kx-sheet-title"
      >
        {title && (
          <Offcanvas.Header closeButton>
            <Offcanvas.Title id="kx-sheet-title" as="h2" className="h5 mb-0">
              {title}
            </Offcanvas.Title>
          </Offcanvas.Header>
        )}
        <Offcanvas.Body className={bodyClassName}>{children}</Offcanvas.Body>
        {footer && <div className="kx-sheet-footer">{footer}</div>}
      </Offcanvas>
    );
  }

  return (
    <Modal
      show={show}
      onHide={onHide}
      centered
      size={size}
      backdrop={isStatic ? "static" : true}
      aria-labelledby="kx-sheet-title"
    >
      {title && (
        <Modal.Header closeButton>
          <Modal.Title id="kx-sheet-title" as="h2" className="h5 mb-0">
            {title}
          </Modal.Title>
        </Modal.Header>
      )}
      <Modal.Body className={bodyClassName}>{children}</Modal.Body>
      {footer && <Modal.Footer>{footer}</Modal.Footer>}
    </Modal>
  );
};

export default ResponsiveSheet;
