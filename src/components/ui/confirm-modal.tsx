'use client';

import React from 'react';
import { Warning } from '@phosphor-icons/react';
import { ModalShell } from '@/components/ui/modal-shell';
import { Button } from '@/components/ui/button';
import { AppIcon } from '@/components/ui/app-icon';

export interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel: string;
  variant?: 'danger' | 'primary';
  loading?: boolean;
}

export function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel,
  cancelLabel,
  variant = 'danger',
  loading = false,
}: ConfirmModalProps) {
  return (
    <ModalShell
      isOpen={isOpen}
      onClose={loading ? () => {} : onClose}
      maxWidth="sm"
      badge={
        <div
          className={
            variant === 'danger'
              ? 'mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-danger/35 bg-danger/15 text-danger'
              : 'mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-game-accent/35 bg-game-accent/15 text-game-accent'
          }
        >
          <AppIcon icon={Warning} size={24} weight="duotone" />
        </div>
      }
      title={title}
      subtitle={description}
    >
      <div className="flex items-center gap-2.5 pt-1">
        <Button
          type="button"
          variant="secondary"
          size="md"
          fullWidth
          onClick={onClose}
          disabled={loading}
        >
          {cancelLabel}
        </Button>
        <Button
          type="button"
          variant={variant}
          size="md"
          fullWidth
          loading={loading}
          onClick={onConfirm}
        >
          {confirmLabel}
        </Button>
      </div>
    </ModalShell>
  );
}
