import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import EventClosed from '../components/EventClosed';
import { API_BASE } from '../config';

const formatCurrency = (currency, amount) => {
  if (currency === 'INR') return `Rs. ${amount}`;
  return `${currency} ${amount}`;
};

export default function RegisterForm(props) {
  const { eventId: paramEventId } = useParams();
  const [calculatedFee, setCalculatedFee] = useState(null);
  const [calculatedAmount, setCalculatedAmount] = useState(null);
  const navigate = useNavigate();

  const eventId = props?.eventId || paramEventId;

  const [event, setEvent] = useState(props?.initialEvent || null);
  const [formData, setFormData] = useState(() => Object.fromEntries((props?.initialEvent?.formFields || []).map(f => [f.name, ''])));
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(!props?.initialEvent);
  const [error, setError] = useState('');

  useEffect(() => {
    if (props?.initialEvent) {
      setEvent(props.initialEvent);
      setFormData(Object.fromEntries((props.initialEvent.formFields || []).map(f => [f.name, ''])));
      setLoading(false);
      return;
    }
    if (!eventId) return;

    fetch(`${API_BASE}/events/${eventId}`)
      .then(async (res) => {
        if (!res.ok) throw new Error('Invalid response');
        return res.json();
      })
      .then((data) => {
        setEvent(data);
        const initialFormState = {};
        data.formFields.forEach((f) => {
          initialFormState[f.name] = '';
        });
        setFormData(initialFormState);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error loading event:', err.message);
        setError('The event you are looking for could not be loaded. Please check the link or try again later.');
        setLoading(false);
        setEvent(null);
      });
  }, [eventId, props?.initialEvent]);

  const handleChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  useEffect(() => {
    if (!event) return;

    const rules = event.feeOptions?.options || [];

    let matchedFee = null;
    let matchedCurrency = 'INR';
    let foundMatch = false;

    for (const rule of rules) {
      const logic = rule.logic || 'AND';
      const conditions = rule.conditions || [];

      const matches = conditions.map((cond) => {
        const userValue = (formData[cond.field] || '').toString().toLowerCase();
        const ruleValue = (cond.value || '').toLowerCase();
        return userValue === ruleValue;
      });

      const isMatch =
        logic === 'AND'
          ? matches.every(Boolean)
          : matches.some(Boolean);

      if (isMatch) {
        matchedFee = rule.fee;
        matchedCurrency = rule.currency || 'INR';
        foundMatch = true;
        break;
      }
    }

    if (foundMatch) {
      setCalculatedAmount(matchedFee);
      setCalculatedFee(formatCurrency(matchedCurrency, matchedFee));
    } else {
      setCalculatedAmount(null);
      setCalculatedFee(null);
    }
  }, [formData, event]);

  const validate = () => {
    const newErrors = {};

    event.formFields.forEach((field) => {
      const value = formData[field.name];

      if (field.required && !value) {
        newErrors[field.name] = `${field.label} is required`;
      }

      if (field.type === 'email' && value) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
          newErrors[field.name] = 'Please enter a valid email address';
        }
      }

      if (field.type === 'tel' && value) {
        const phoneRegex = /^[6-9]\d{9}$/;
        if (!phoneRegex.test(value)) {
          newErrors[field.name] = 'Please enter a valid 10-digit mobile number';
        }
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      eventId: parseInt(eventId),
      fullName: formData.fullName || formData.FullName || formData.Name || formData.name || '',
      email: formData.email || formData.Email || '',
      mobile: formData.mobile || formData.Mobile || formData['WhatsApp Number'] || formData['Contact Number'] || formData['Contact number'] || '',
      formData,
    };

    try {
      const res = await fetch(`${API_BASE}/rsvp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const result = await res.text();
      if (!res.ok) {
        let message = 'Registration could not be started. Please contact the organiser or try again.';
        try { message = JSON.parse(result).error || message; } catch { /* Non-JSON API error. */ }
        throw new Error(message);
      }
      if (res.ok && result.includes('<form')) {
        const win = window.open('', '_self');
        win.document.open();
        win.document.write(result);
        win.document.close();
      } else if (result.includes('/thank-you?free=true')) {
        navigate(`/thank-you?free=true&slug=${encodeURIComponent(event.slug)}`);
      } else {
        throw new Error('Payment could not be started. Please try again.');
      }
    } catch (err) {
      console.error('Error submitting form:', err);
      alert(err.message || 'Something went wrong while submitting your registration. Please try again.');
    }
  };

  if (loading) return <div className="p-6 text-center text-brand-700 animate-pulse">Loading event details...</div>;
  if (!event) return <div className="p-6 text-center text-red-600 animate-fade">{error || 'Event not found.'}</div>;
  if (event.isActive === false) return <EventClosed event={event} />;
  if (event.registrationEnabled === false) return <div className="p-6 text-center">This is an information-only event. Registration is not available.</div>;

  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-brand-50 text-brand-900 p-4 md:p-8 max-w-2xl mx-auto rounded-3xl"
    >
      <h1 className="text-2xl font-bold mb-4">Register for {event.title}</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        {event.formFields.map((field) => (
          <div key={field.name}>
            <label className="block text-sm font-medium mb-1">
              {field.label}{field.required && ' *'}
            </label>
            {['text', 'email', 'tel'].includes(field.type) && (
              <>
                <input
                  type={field.type}
                  name={field.name}
                  required={field.required}
                  className={`w-full px-3 py-2 border rounded-md ${errors[field.name] ? 'border-red-500' : 'border-gray-300'}`}
                  value={formData[field.name]}
                  onChange={(e) => handleChange(field.name, e.target.value)}
                />
                {errors[field.name] && (
                  <p className="text-sm text-red-500 mt-1">{errors[field.name]}</p>
                )}
              </>
            )}
            {field.type === 'textarea' && (
              <>
                <textarea
                  name={field.name}
                  required={field.required}
                  rows="4"
                  className={`w-full px-3 py-2 border rounded-md ${errors[field.name] ? 'border-red-500' : 'border-gray-300'}`}
                  value={formData[field.name]}
                  onChange={(e) => handleChange(field.name, e.target.value)}
                />
                {errors[field.name] && (
                  <p className="text-sm text-red-500 mt-1">{errors[field.name]}</p>
                )}
              </>
            )}
            {field.type === 'radio' && (
              <div className="space-y-1">
                {field.options.map((option) => (
                  <label key={option} className="inline-flex items-center mr-4">
                    <input
                      type="radio"
                      name={field.name}
                      value={option}
                      checked={formData[field.name] === option}
                      onChange={() => handleChange(field.name, option)}
                      required={field.required}
                      className="mr-1"
                    />
                    {option}
                  </label>
                ))}
                {errors[field.name] && (
                  <p className="text-sm text-red-500 mt-1">{errors[field.name]}</p>
                )}
              </div>
            )}
            {field.type === 'select' && (
              <>
                <select
                  name={field.name}
                  required={field.required}
                  className={`w-full px-3 py-2 border rounded-md ${errors[field.name] ? 'border-red-500' : 'border-gray-300'}`}
                  value={formData[field.name]}
                  onChange={(e) => handleChange(field.name, e.target.value)}
                >
                  <option value="">Select an option</option>
                  {field.options.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                {errors[field.name] && (
                  <p className="text-sm text-red-500 mt-1">{errors[field.name]}</p>
                )}
              </>
            )}

            {/* Checkbox handling */}
            {field.type === 'checkbox' && (
              <div className="space-y-1">
                <label className="inline-flex items-center mr-4">
                  <input
                    type="checkbox"
                    name={field.name}
                    checked={!!formData[field.name]} // Boolean check
                    onChange={(e) => handleChange(field.name, e.target.checked)}
                    required={field.required}
                    className="mr-2 h-4 w-4"
                  />
                  <span className="text-sm">{field.label_subtext || 'Accept terms'}</span>
                </label>
                {errors[field.name] && (
                  <p className="text-sm text-red-500 mt-1">{errors[field.name]}</p>
                )}
              </div>
            )}
          </div>
        ))}
        {calculatedFee && (
          <div className="text-lg font-semibold text-green-700 border border-green-300 bg-green-50 px-4 py-2 rounded">
            Total Fee: {calculatedFee}
          </div>
        )}
        <button type="submit" className="w-full bg-red-600 hover:bg-brand-700 text-white py-2 rounded-lg">
          {calculatedAmount === 0 ? 'Submit' : 'Proceed to Payment'}
        </button>
      </form>
    </motion.div>
  );
}
