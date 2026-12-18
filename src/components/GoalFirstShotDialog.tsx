import { Play } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export function GoalFirstShotDialog({ open, skip, practice, restoreFocus }: {
  open: boolean;
  skip: () => void;
  practice: () => void;
  restoreFocus: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={nextOpen => { if (!nextOpen) skip(); }}>
      <DialogContent className="dg-dialog max-w-[calc(100%-2rem)] rounded-2xl sm:max-w-md" onCloseAutoFocus={event => { event.preventDefault(); restoreFocus(); }}>
        <DialogHeader>
          <DialogTitle className="text-2xl font-black">One warm-up shot?</DialogTitle>
          <DialogDescription className="text-[var(--dg-muted)]">Start the shot, then use the button or Space:</DialogDescription>
        </DialogHeader>
        <ol className="list-decimal space-y-1.5 pl-5 text-sm text-[var(--dg-ink)]">
          <li>Press to lock left or right.</li>
          <li>Press again to lock height.</li>
          <li>Hold, then release in the green zone.</li>
        </ol>
        <p className="text-sm text-[var(--dg-muted)]">Aim into the wind. Aim a little higher on longer shots.</p>
        <div className="flex flex-wrap justify-end gap-2">
          <button type="button" className="dg-outline" onClick={skip}>Skip to daily</button>
          <button type="button" className="dg-action" onClick={practice}><Play size={15} fill="currentColor"/> Try one shot</button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
