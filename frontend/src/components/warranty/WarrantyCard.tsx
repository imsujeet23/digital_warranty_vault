/**
 * WarrantyCard Component
 *
 * Displays a single warranty record with status indication
 * and key information.
 */

import { FormEvent, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  Hash,
  Package,
  Pencil,
  XCircle,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FormInput } from '@/components/forms/FormInput';
import { Label } from '@/components/ui/label';
import { AlertMessage } from '@/components/feedback/AlertMessage';
import { WarrantyResponse } from '@/types';
import {
  formatDate,
  getWarrantyStatus,
  updateWarranty,
  validateWarrantyInput,
} from '@/services/warrantyService';
import { cn } from '@/lib/utils';

interface WarrantyCardProps {
  warranty: WarrantyResponse;
  onWarrantyUpdated: (warranty: WarrantyResponse) => void;
}

/**
 * WarrantyCard displays warranty information with visual status indicators.
 */
export function WarrantyCard({ warranty, onWarrantyUpdated }: WarrantyCardProps) {
  const status = getWarrantyStatus(warranty.expiryDate);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [productName, setProductName] = useState(warranty.productName);
  const [serialNumber, setSerialNumber] = useState(warranty.serialNumber);
  const [purchaseDate, setPurchaseDate] = useState(warranty.purchaseDate.split('T')[0]);
  const [warrantyMonths, setWarrantyMonths] = useState(String(warranty.warrantyMonths));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState<string | null>(null);

  useEffect(() => {
    if (isEditing) {
      return;
    }

    setProductName(warranty.productName);
    setSerialNumber(warranty.serialNumber);
    setPurchaseDate(warranty.purchaseDate.split('T')[0]);
    setWarrantyMonths(String(warranty.warrantyMonths));
  }, [isEditing, warranty]);

  const statusStyles = {
    active: {
      badge: 'badge-success',
      icon: <CheckCircle2 className="h-4 w-4" />,
      label: 'Active',
    },
    expiring: {
      badge: 'badge-warning',
      icon: <AlertTriangle className="h-4 w-4" />,
      label: 'Expiring Soon',
    },
    expired: {
      badge: 'badge-destructive',
      icon: <XCircle className="h-4 w-4" />,
      label: 'Expired',
    },
  };

  const currentStatus = statusStyles[status.status];
  const today = new Date().toISOString().split('T')[0];

  const handleCancel = () => {
    setIsEditing(false);
    setApiError(null);
    setErrors({});
  };

  const handleUpdate = async (e: FormEvent) => {
    e.preventDefault();
    setApiError(null);

    if (!warranty.id) {
      setApiError('Warranty ID missing. Please reload the page.');
      return;
    }

    const monthsNum = parseInt(warrantyMonths, 10) || 0;
    const validation = validateWarrantyInput(productName, serialNumber, purchaseDate, monthsNum);

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setIsSaving(true);

    const result = await updateWarranty(
      warranty.id,
      productName.trim(),
      serialNumber.trim(),
      purchaseDate,
      monthsNum
    );

    setIsSaving(false);

    if (!result.success || !result.data) {
      setApiError(result.error?.message || 'Failed to update warranty');
      return;
    }

    onWarrantyUpdated(result.data);
    setIsEditing(false);
  };

  return (
    <Card className={cn(
      'card-elevated transition-all hover:shadow-elevated animate-fade-in',
      status.status === 'expired' && 'opacity-70'
    )}>
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-4 flex-1 min-w-0">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 flex-shrink-0">
              <Package className="h-6 w-6 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-foreground truncate">
                {warranty.productName}
              </h3>
              <p className="text-sm text-muted-foreground mt-0.5">
                {warranty.warrantyMonths} month warranty
              </p>
              <p className="text-sm text-muted-foreground mt-0.5 flex items-center gap-1">
                <Hash className="h-3.5 w-3.5" />
                Serial: {warranty.serialNumber || 'N/A'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!isEditing && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsEditing(true)}
              >
                <Pencil className="h-4 w-4" />
                Edit
              </Button>
            )}
            <div className={currentStatus.badge}>
              {currentStatus.icon}
              <span className="ml-1">{currentStatus.label}</span>
            </div>
          </div>
        </div>

        {!isEditing && (
          <>
            <div className="mt-4 pt-4 border-t border-border grid grid-cols-2 gap-4">
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <div>
                  <span className="text-muted-foreground">Purchased: </span>
                  <span className="text-foreground font-medium">
                    {formatDate(warranty.purchaseDate)}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <div>
                  <span className="text-muted-foreground">Expires: </span>
                  <span className={cn(
                    'font-medium',
                    status.status === 'active' && 'text-success',
                    status.status === 'expiring' && 'text-warning',
                    status.status === 'expired' && 'text-destructive'
                  )}>
                    {formatDate(warranty.expiryDate)}
                  </span>
                </div>
              </div>
            </div>

            <p className="text-xs text-muted-foreground mt-3">
              {status.message}
            </p>
          </>
        )}

        {isEditing && (
          <form onSubmit={handleUpdate} className="mt-4 pt-4 border-t border-border space-y-4">
            {apiError && <AlertMessage type="error">{apiError}</AlertMessage>}

            <FormInput
              id={`productName-${warranty.id}`}
              label="Product Name"
              type="text"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              error={errors.productName}
              disabled={isSaving}
              maxLength={100}
            />

            <FormInput
              id={`serialNumber-${warranty.id}`}
              label="Product Serial Number"
              type="text"
              value={serialNumber}
              onChange={(e) => setSerialNumber(e.target.value)}
              error={errors.serialNumber}
              disabled={isSaving}
              maxLength={100}
            />

            <div className="form-field">
              <Label htmlFor={`purchaseDate-${warranty.id}`} className="form-label">
                Purchase Date
              </Label>
              <input
                id={`purchaseDate-${warranty.id}`}
                type="date"
                value={purchaseDate}
                onChange={(e) => setPurchaseDate(e.target.value)}
                max={today}
                disabled={isSaving}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              />
              {errors.purchaseDate && (
                <p className="form-error" role="alert">{errors.purchaseDate}</p>
              )}
            </div>

            <FormInput
              id={`warrantyMonths-${warranty.id}`}
              label="Warranty Duration (months)"
              type="number"
              value={warrantyMonths}
              onChange={(e) => setWarrantyMonths(e.target.value)}
              error={errors.warrantyMonths}
              disabled={isSaving}
              min={1}
              max={120}
            />

            <div className="flex gap-2">
              <Button type="submit" size="sm" disabled={isSaving}>
                {isSaving ? 'Saving...' : 'Save Changes'}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={isSaving}
                onClick={handleCancel}
              >
                Cancel
              </Button>
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
