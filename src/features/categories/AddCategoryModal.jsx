import { Modal } from '../../components/ui/Modal';
import CategoryForm from './CategoryForm';

export default function AddCategoryModal({ open, onClose, category = null, onCreated, onSaved }) {
  if (!open) return null;
  const isEdit = Boolean(category?.id);

  return (
    <Modal title={isEdit ? 'Edit Category' : 'Add Category'} onClose={onClose} maxWidth="max-w-lg">
      <CategoryForm
        layout="modal"
        category={category}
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
