"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Exchange, Sector } from "@/types/portfolio";
import { PortfolioService } from "@/services/portfolio-service";
import { X, Plus, Loader2 } from "lucide-react";

const addStockSchema = z.object({
  stockName: z.string().min(1, "Stock name is required"),
  exchange: z.nativeEnum(Exchange, { message: "Exchange is required" }),
  stockCode: z.string().min(1, "Stock code is required"),
  sector: z.nativeEnum(Sector).optional(),
  quantity: z.number().min(0.0001, "Quantity must be greater than 0"),
  purchasePrice: z.number().min(0.01, "Purchase price must be greater than 0"),
  notes: z.string().optional(),
}); // Zod schema is used to validate the form data

type AddStockFormData = z.infer<typeof addStockSchema>; // Type of the form data

interface AddStockModalProps {
  // Props for the AddStockModal component
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (stockName: string) => void;
}

export const AddStockModal: React.FC<AddStockModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);

  // Handle animation states
  React.useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      // Small delay to ensure DOM is ready before starting animation
      setTimeout(() => setIsVisible(true), 10);
    } else {
      setIsVisible(false);
      // Wait for animation to complete before removing from DOM
      setTimeout(() => setShouldRender(false), 300);
    }
  }, [isOpen]);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<AddStockFormData>({
    resolver: zodResolver(addStockSchema), // Zod resolver is used to validate the form data
    defaultValues: {
      exchange: Exchange.NSE,
      sector: Sector.OTHER,
    },
  });

  const quantity = watch("quantity") || 0;
  const purchasePrice = watch("purchasePrice") || 0;
  const investmentAmount = quantity * purchasePrice;

  const onSubmit = async (data: AddStockFormData) => {
    try {
      setIsSubmitting(true);
      await PortfolioService.createPortfolioEntry({
        stockName: data.stockName,
        exchange: data.exchange,
        stockCode: data.stockCode.toUpperCase(),
        sector: data.sector,
        quantity: data.quantity,
        purchasePrice: data.purchasePrice,
        notes: data.notes,
      });

      reset();
      onSuccess(data.stockName);
      onClose();
    } catch (error: any) {
      console.error("Error adding stock:", error);
      alert(error.message || "Failed to add stock. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      reset();
      onClose();
    }
  };

  if (!shouldRender) return null;

  return (
    <div
      className={`fixed inset-0 flex items-center justify-center z-50 p-2 sm:p-4 transition-all duration-300 ease-in-out ${
        isVisible
          ? "bg-black/30 backdrop-blur-sm"
          : "bg-black/0 backdrop-blur-none"
      }`}
    >
      <div
        className={`bg-white rounded-lg shadow-xl max-w-md w-full max-h-[95vh] sm:max-h-[90vh] overflow-y-auto transform transition-all duration-300 ease-in-out ${
          isVisible ? "scale-100 opacity-100" : "scale-95 opacity-0"
        }`}
      >
        <div className="flex items-center justify-between p-4 sm:p-6 border-b">
          <h2 className="text-lg sm:text-xl font-semibold text-gray-900 flex items-center gap-2">
            <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
            Add New Stock
          </h2>
          <button
            onClick={handleClose}
            disabled={isSubmitting}
            className="text-gray-400 hover:text-gray-600 disabled:opacity-50 p-1"
            aria-label="Close modal"
          >
            <X className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="p-4 sm:p-6 space-y-4"
        >
          {/* Stock Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Stock Name *
            </label>
            <input
              type="text"
              {...register("stockName")}
              className="w-full px-3 py-2 border border-gray-300 text-gray-700 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g., Infosys Limited"
              disabled={isSubmitting}
            />
            {errors.stockName && (
              <p className="text-red-600 text-sm mt-1">
                {errors.stockName.message}
              </p>
            )}
          </div>

          {/* Stock Code */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Stock Code *
            </label>
            <input
              type="text"
              {...register("stockCode")}
              className="w-full px-3 py-2 border border-gray-300 text-gray-700 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 uppercase"
              placeholder="e.g., INFY"
              disabled={isSubmitting}
            />
            {errors.stockCode && (
              <p className="text-red-600 text-sm mt-1">
                {errors.stockCode.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Exchange */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Exchange *
              </label>
              <select
                {...register("exchange")}
                className="w-full px-3 py-2 border border-gray-300 text-gray-700 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                disabled={isSubmitting}
              >
                {Object.values(Exchange).map((exchange) => (
                  <option key={exchange} value={exchange}>
                    {exchange}
                  </option>
                ))}
              </select>
              {errors.exchange && (
                <p className="text-red-600 text-sm mt-1">
                  {errors.exchange.message}
                </p>
              )}
            </div>

            {/* Sector */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Sector
              </label>
              <select
                {...register("sector")}
                className="w-full px-3 py-2 border border-gray-300 text-gray-700 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                disabled={isSubmitting}
              >
                {Object.values(Sector).map((sector) => (
                  <option key={sector} value={sector}>
                    {sector}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Quantity */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Quantity *
              </label>
              <input
                type="number"
                step="0.0001"
                min="0.0001"
                {...register("quantity", { valueAsNumber: true })}
                className="w-full px-3 py-2 border border-gray-300 text-gray-700 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., 10"
                disabled={isSubmitting}
              />
              {errors.quantity && (
                <p className="text-red-600 text-sm mt-1">
                  {errors.quantity.message}
                </p>
              )}
            </div>

            {/* Purchase Price */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Purchase Price (₹) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                {...register("purchasePrice", { valueAsNumber: true })}
                className="w-full px-3 py-2 border border-gray-300 text-gray-700 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., 1800.75"
                disabled={isSubmitting}
              />
              {errors.purchasePrice && (
                <p className="text-red-600 text-sm mt-1">
                  {errors.purchasePrice.message}
                </p>
              )}
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Notes (Optional)
            </label>
            <textarea
              {...register("notes")}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 text-gray-700 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
              placeholder="Add any notes about this investment..."
              disabled={isSubmitting}
            />
          </div>

          {/* Investment Amount Display */}
          <div className="bg-gray-50 p-3 rounded-md">
            <p className="text-sm text-gray-600">
              <span className="font-medium">Investment Amount:</span>{" "}
              <span className="font-semibold text-gray-900">
                ₹{investmentAmount.toFixed(2)}
              </span>
              <span className="text-xs text-gray-500 ml-2">
                ({quantity} × ₹{purchasePrice.toFixed(2)})
              </span>
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={handleClose}
              disabled={isSubmitting}
              className="flex-1 px-4 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Adding...
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  Add Stock
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
