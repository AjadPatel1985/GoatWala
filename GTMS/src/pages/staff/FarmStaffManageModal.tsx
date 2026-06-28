import { Modal } from "@/components/ui";
import { FarmStaffPanel } from "@/pages/staff/FarmStaffPanel";
import type { AuthUserListItem } from "@/services/authService";

interface FarmStaffManageModalProps {
  farmOwner: AuthUserListItem | null;
  onClose: () => void;
}

export function FarmStaffManageModal({ farmOwner, onClose }: FarmStaffManageModalProps) {
  const farmName = farmOwner?.farmProfile?.farmName || farmOwner?.name;

  return (
    <Modal
      isOpen={!!farmOwner}
      onClose={onClose}
      title="Manage staff"
      size="lg"
    >
      {farmOwner && (
        <FarmStaffPanel
          embedded
          farmId={farmOwner._id}
          farmName={farmName}
        />
      )}
    </Modal>
  );
}
