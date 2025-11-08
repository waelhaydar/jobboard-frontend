'use client';

import { useState } from 'react';
import { Loader2 } from 'lucide-react';

interface PaymentFormProps {
  onSuccess?: (paymentUrl: string) => void;
  onError?: (error: string) => void;
}

export default function PaymentForm({ onSuccess, onError }: PaymentFormProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    order_id: '',
    invoice: '',
    amount: '',
    currency: 'USD',
    order_user_login: '',
    order_user_email: '',
    order_billing_phone: '',
    order_first_name: '',
    order_last_name: '',
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch('/api/payment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (result.success) {
        setSuccess('Payment request created successfully!');
        if (result.message && onSuccess) {
          onSuccess(result.message);
        }
      } else {
        setError(result.message || 'Failed to create payment request');
        if (onError) {
          onError(result.message || 'Failed to create payment request');
        }
      }
    } catch (err) {
      const errorMessage = 'Network error occurred';
      setError(errorMessage);
      if (onError) {
        onError(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto bg-card/80 border border-border rounded-xl shadow-lg p-6">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-foreground">Create Payment Request</h2>
        <p className="text-muted-foreground mt-2">Fill in the details to create a payment request</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2 text-foreground">Order ID *</label>
            <input
              type="text"
              value={formData.order_id}
              onChange={(e) => handleInputChange('order_id', e.target.value)}
              required
              className="w-full px-4 py-3 bg-background border border-input text-foreground placeholder-muted-foreground rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
              placeholder="123"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2 text-foreground">Amount *</label>
            <input
              type="number"
              step="0.01"
              value={formData.amount}
              onChange={(e) => handleInputChange('amount', e.target.value)}
              required
              className="w-full px-4 py-3 bg-background border border-input text-foreground placeholder-muted-foreground rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
              placeholder="100.00"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2 text-foreground">Currency *</label>
          <select
            value={formData.currency}
            onChange={(e) => handleInputChange('currency', e.target.value)}
            className="w-full px-4 py-3 bg-background border border-input text-foreground rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
          >
            <option value="USD">USD</option>
            <option value="LBP">LBP</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2 text-foreground">Invoice Description *</label>
          <input
            type="text"
            value={formData.invoice}
            onChange={(e) => handleInputChange('invoice', e.target.value)}
            required
            className="w-full px-4 py-3 bg-background border border-input text-foreground placeholder-muted-foreground rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
            placeholder="Payment for order #123"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2 text-foreground">Email *</label>
          <input
            type="email"
            value={formData.order_user_email}
            onChange={(e) => handleInputChange('order_user_email', e.target.value)}
            required
            className="w-full px-4 py-3 bg-background border border-input text-foreground placeholder-muted-foreground rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
            placeholder="customer@example.com"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2 text-foreground">Phone *</label>
          <input
            type="tel"
            value={formData.order_billing_phone}
            onChange={(e) => handleInputChange('order_billing_phone', e.target.value)}
            required
            className="w-full px-4 py-3 bg-background border border-input text-foreground placeholder-muted-foreground rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
            placeholder="+1234567890"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2 text-foreground">First Name</label>
            <input
              type="text"
              value={formData.order_first_name}
              onChange={(e) => handleInputChange('order_first_name', e.target.value)}
              className="w-full px-4 py-3 bg-background border border-input text-foreground placeholder-muted-foreground rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
              placeholder="John"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2 text-foreground">Last Name</label>
            <input
              type="text"
              value={formData.order_last_name}
              onChange={(e) => handleInputChange('order_last_name', e.target.value)}
              className="w-full px-4 py-3 bg-background border border-input text-foreground placeholder-muted-foreground rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
              placeholder="Doe"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2 text-foreground">Username</label>
          <input
            type="text"
            value={formData.order_user_login}
            onChange={(e) => handleInputChange('order_user_login', e.target.value)}
            className="w-full px-4 py-3 bg-background border border-input text-foreground placeholder-muted-foreground rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
            placeholder="username"
          />
        </div>

        {error && (
          <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
            <p className="text-destructive text-sm">{error}</p>
          </div>
        )}

        {success && (
          <div className="p-3 bg-primary/10 border border-primary/20 rounded-lg">
            <p className="text-primary text-sm">{success}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-accent text-white py-3 rounded-lg font-medium hover:bg-accent/90 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <div className="flex items-center justify-center gap-2">
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              Creating Payment...
            </div>
          ) : (
            'Create Payment Request'
          )}
        </button>
      </form>
    </div>
  );
}
