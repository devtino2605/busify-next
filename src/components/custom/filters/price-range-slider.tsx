"use client";

import { useState, useEffect } from "react";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DollarSign } from "lucide-react";
import { motion } from "framer-motion";

interface PriceRangeSliderProps {
  min?: number;
  max?: number;
  value?: [number, number];
  onChange?: (value: [number, number]) => void;
  currency?: string;
  step?: number;
}

const PriceRangeSlider = ({
  min = 0,
  max = 1000000,
  value = [min, max],
  onChange,
  currency = "đ",
  step = 10000,
}: PriceRangeSliderProps) => {
  const [range, setRange] = useState<[number, number]>(value);
  const [minInput, setMinInput] = useState(value[0].toString());
  const [maxInput, setMaxInput] = useState(value[1].toString());

  useEffect(() => {
    setRange(value);
    setMinInput(value[0].toString());
    setMaxInput(value[1].toString());
  }, [value]);

  const handleSliderChange = (newValue: number[]) => {
    const newRange: [number, number] = [newValue[0], newValue[1]];
    setRange(newRange);
    setMinInput(newValue[0].toString());
    setMaxInput(newValue[1].toString());
    onChange?.(newRange);
  };

  const handleMinInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^0-9]/g, "");
    setMinInput(value);
    const numValue = parseInt(value) || min;
    if (numValue <= range[1] && numValue >= min) {
      const newRange: [number, number] = [numValue, range[1]];
      setRange(newRange);
      onChange?.(newRange);
    }
  };

  const handleMaxInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^0-9]/g, "");
    setMaxInput(value);
    const numValue = parseInt(value) || max;
    if (numValue >= range[0] && numValue <= max) {
      const newRange: [number, number] = [range[0], numValue];
      setRange(newRange);
      onChange?.(newRange);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("vi-VN").format(value);
  };

  return (
    <div className="space-y-6">
      {/* Visual Price Display */}
      <div className="flex items-center justify-between">
        <motion.div
          key={range[0]}
          initial={{ scale: 1.2, color: "#10b981" }}
          animate={{ scale: 1, color: "#000000" }}
          className="flex items-center gap-1"
        >
          <DollarSign className="w-4 h-4 text-green-600" />
          <span className="text-lg font-bold text-foreground">
            {formatCurrency(range[0])}
          </span>
          <span className="text-sm text-muted-foreground">{currency}</span>
        </motion.div>
        <span className="text-muted-foreground">—</span>
        <motion.div
          key={range[1]}
          initial={{ scale: 1.2, color: "#10b981" }}
          animate={{ scale: 1, color: "#000000" }}
          className="flex items-center gap-1"
        >
          <DollarSign className="w-4 h-4 text-green-600" />
          <span className="text-lg font-bold text-foreground">
            {formatCurrency(range[1])}
          </span>
          <span className="text-sm text-muted-foreground">{currency}</span>
        </motion.div>
      </div>

      {/* Slider */}
      <div className="px-2">
        <Slider
          min={min}
          max={max}
          step={step}
          value={[range[0], range[1]]}
          onValueChange={handleSliderChange}
          className="w-full"
        />
      </div>

      {/* Min/Max Labels */}
      <div className="flex items-center justify-between text-xs text-muted-foreground px-2">
        <span>
          {formatCurrency(min)}
          {currency}
        </span>
        <span>
          {formatCurrency(max)}
          {currency}
        </span>
      </div>

      {/* Input Fields */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="min-price" className="text-xs text-muted-foreground">
            Min Price
          </Label>
          <div className="relative">
            <Input
              id="min-price"
              type="text"
              value={minInput}
              onChange={handleMinInputChange}
              onBlur={() => setMinInput(range[0].toString())}
              className="pr-8"
              placeholder={min.toString()}
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
              {currency}
            </span>
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="max-price" className="text-xs text-muted-foreground">
            Max Price
          </Label>
          <div className="relative">
            <Input
              id="max-price"
              type="text"
              value={maxInput}
              onChange={handleMaxInputChange}
              onBlur={() => setMaxInput(range[1].toString())}
              className="pr-8"
              placeholder={max.toString()}
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
              {currency}
            </span>
          </div>
        </div>
      </div>

      {/* Quick Preset Buttons */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => handleSliderChange([min, 200000])}
          className="px-3 py-1 text-xs bg-secondary hover:bg-secondary/80 rounded-full transition-colors"
        >
          Under 200k
        </button>
        <button
          onClick={() => handleSliderChange([200000, 500000])}
          className="px-3 py-1 text-xs bg-secondary hover:bg-secondary/80 rounded-full transition-colors"
        >
          200k - 500k
        </button>
        <button
          onClick={() => handleSliderChange([500000, max])}
          className="px-3 py-1 text-xs bg-secondary hover:bg-secondary/80 rounded-full transition-colors"
        >
          Over 500k
        </button>
        <button
          onClick={() => handleSliderChange([min, max])}
          className="px-3 py-1 text-xs bg-secondary hover:bg-secondary/80 rounded-full transition-colors"
        >
          Any Price
        </button>
      </div>
    </div>
  );
};

export default PriceRangeSlider;
