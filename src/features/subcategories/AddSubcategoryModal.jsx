import { Modal } from '../../components/ui/Modal';
import SubcategoryForm from './SubcategoryForm';

export default function AddSubcategoryModal({
  open,
  onClose,
  subcategory = null,
  initialCategoryId = '',
  categories,
  onCreated,
  onSaved,
}) {
  if (!open) return null;
  const isEdit = Boolean(subcategory?.id);

  return (
    <Modal title={isEdit ? 'Edit Subcategory' : 'Add Subcategory'} onClose={onClose}>
      <SubcategoryForm
        layout="modal"
        subcategory={subcategory}
        initialCategoryId={initialCategoryId}
        categories={categories}
        onCancel={onClose}
        onSuccess={(saved) => {
          if (isEdit) onSaved?.(saved);
          else onCreated?.(saved);
          onClose();
        }}
      />
    </Modal>
  );
}
