import { useState } from 'react'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'
import { Input } from '../ui/Input'
import { AlertTriangle } from 'lucide-react'

export function DangerSection() {
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [confirmText, setConfirmText] = useState('')

  const handleDeleteAccount = () => {
    console.log('Delete account')
  }

  return (
    <>
      <div className="rounded-xl border border-(--color-danger)/20 bg-red-50 p-6">
        <h2 className="text-lg font-semibold text-(--color-danger)">
          Danger Zone
        </h2>
        <p className="mt-1 text-sm text-(--color-danger)/70">
          Irreversible actions
        </p>

        <div className="mt-4">
          <p className="mb-2 text-sm font-medium">Delete Account</p>
          <p className="mb-4 text-xs text-(--color-text-secondary)">
            Permanently delete your account and all associated data. This action
            cannot be undone.
          </p>
          <Button
            variant="danger"
            size="sm"
            onClick={() => setShowDeleteModal(true)}
          >
            Delete Account
          </Button>
        </div>
      </div>

      <Modal
        open={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Delete Account"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-3 rounded-lg bg-red-50 p-4">
            <AlertTriangle className="h-6 w-6 shrink-0 text-(--color-danger)" />
            <p className="text-sm text-(--color-danger)">
              This will permanently delete your account and all your data. This
              action cannot be undone.
            </p>
          </div>

          <p className="text-sm text-(--color-text-secondary)">
            Type <strong>DELETE</strong> to confirm:
          </p>

          <Input
            id="confirmDelete"
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            placeholder="Type DELETE to confirm"
          />

          <div className="flex justify-end gap-3">
            <Button
              variant="secondary"
              onClick={() => setShowDeleteModal(false)}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              disabled={confirmText !== 'DELETE'}
              onClick={handleDeleteAccount}
            >
              Delete Forever
            </Button>
          </div>
        </div>
      </Modal>
    </>
  )
}
