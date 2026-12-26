import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE, handleApiResponse } from '../config';
import EventEmailTemplateEditor from '../components/EventEmailTemplateEditor';
import EventHtmlEditor, { MAX_EVENT_HTML_BYTES } from '../components/EventHtmlEditor';
import EventAudienceEditor from '../components/EventAudienceEditor';


const ICS_CONFERENCE_TEMPLATE = {
  title: 'Conference Registration Form',
  slug: 'ics-conference-2026',
  date: '2026-08-15T09:00',
  venue: 'MET Institute of Computer Science',
  institute: 'ICS',
  // fee: '1000', 
  formFields: [
    { name: 'fullname', label: 'Full Name', type: 'text', required: true },
    { name: 'email', label: 'Email Address', type: 'email', required: true },
    { name: 'phone', label: 'Phone Number', type: 'tel', required: true },
    { name: 'organization', label: 'Affiliation / Organization', type: 'text', required: false },
    { name: 'country', label: 'Country', type: 'text', required: false },
    { name: 'cmt_paper_id', label: 'CMT Paper ID', type: 'text', required: true },
    { name: 'paper_title', label: 'Paper Title', type: 'text', required: false },
    {
      name: 'author_type',
      label: 'Author Type',
      type: 'select',
      required: true,
      options: ['Presenting Author', 'Co-Author', 'Participant (No Paper)']
    },
    {
      name: 'certificate_category',
      label: 'Certificate Category',
      type: 'select',
      required: true,
      options: ['Main Author Certificate', 'Additional Author Certificate', 'Participant Certificate']
    },
    {
      name: 'category',
      label: 'Registration Category',
      type: 'select',
      required: true,
      options: ['Industry Professional', 'Academic/Research Scholar', 'Student']
    },
    { name: 'accommodation', label: 'Need Accommodation', type: 'checkbox', required: false },
    { name: 'declaration', label: 'I confirm that the information provided is correct', type: 'checkbox', required: true }
  ],
  rules: [
    {
      logic: 'AND',
      conditions: [{ field: 'category', value: 'Industry Professional' }],
      fee: '5000',
      currency: 'INR'
    },
    {
      logic: 'AND',
      conditions: [{ field: 'category', value: 'Academic/Research Scholar' }],
      fee: '3000',
      currency: 'INR'
    },
    {
      logic: 'AND',
      conditions: [{ field: 'category', value: 'Student' }],
      fee: '1000',
      currency: 'INR'
    }
  ]
};

const emptyFieldInput = {
  name: '',
  label: '',
  type: 'text',
  required: false,
  options: '',
};

const emptyRule = {
  logic: 'AND',
  conditions: [{ field: '', value: '' }],
  fee: '',
  currency: 'INR',
};

export default function AdminCreateEventForm() {
  const navigate = useNavigate();
  const [institutes, setInstitutes] = useState([]);
  const [settingsError, setSettingsError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('admin_user') || '{}');
    if (user.role !== 'SUPERADMIN') { navigate('/admin/dashboard'); return; }
    fetch(`${API_BASE}/admin/settings`, { headers: { Authorization: `Bearer ${localStorage.getItem('admin_token')}` } })
      .then(handleApiResponse).then(data => setInstitutes(data.map(s => ({ code: s.instituteCode, name: s.instituteName, ready: !!(s.payuKey && s.payuSalt) }))))
      .catch(() => setSettingsError('Institute settings could not be loaded. Please reload before creating an event.'));
  }, [navigate]);
  const [editingFieldIndex, setEditingFieldIndex] = useState(null);
  const [form, setForm] = useState({
    title: '',
    slug: '',
    date: '',
    endDate: '',
    venue: '',
    audienceHeading: '',
    audienceDetails: '',
    fee: '',
    institute: '',
    landingHtml: '',
    emailTemplate: null,
    registrationEnabled: true,
    formFields: [],
  });
  const [fieldInput, setFieldInput] = useState(emptyFieldInput);
  const [rules, setRules] = useState([]);
  const [currentRule, setCurrentRule] = useState(emptyRule);
  const [editingRuleIndex, setEditingRuleIndex] = useState(null);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };


  const addFormField = () => {
    if (!fieldInput.name || !fieldInput.label) return;

    const newField = {
      ...fieldInput,
      options:
        fieldInput.type === 'radio' || fieldInput.type === 'select'
          ? fieldInput.options.split(',').map((opt) => opt.trim()).filter(Boolean)
          : undefined,
    };

    if (editingFieldIndex !== null) {
      setForm((prev) => {
        const updatedFields = [...prev.formFields];
        updatedFields[editingFieldIndex] = newField;
        return { ...prev, formFields: updatedFields };
      });
      setEditingFieldIndex(null);
    } else {
      setForm((prev) => ({
        ...prev,
        formFields: [...prev.formFields, newField],
      }));
    }

    setFieldInput((prev) => ({ ...prev, name: '', label: '', options: '', required: false }));
  };

  const addCondition = () => {
    setCurrentRule((prev) => ({
      ...prev,
      conditions: [...prev.conditions, { field: '', value: '' }],
    }));
  };

  const updateCondition = (condIdx, field, value) => {
    setCurrentRule((prev) => {
      const updatedConditions = [...prev.conditions];
      updatedConditions[condIdx][field] = value;
      return { ...prev, conditions: updatedConditions };
    });
  };

  const removeCondition = (condIdx) => {
    setCurrentRule((prev) => ({
      ...prev,
      conditions: prev.conditions.filter((_, i) => i !== condIdx),
    }));
  };

  const saveRule = () => {
    if (!currentRule.fee || currentRule.conditions.some((cond) => !cond.field || !cond.value)) return;

    if (editingRuleIndex !== null) {
      setRules((prev) => {
        const updatedRules = [...prev];
        updatedRules[editingRuleIndex] = { ...currentRule };
        return updatedRules;
      });
      setEditingRuleIndex(null);
    } else {
      setRules((prev) => [...prev, { ...currentRule }]);
    }

    setCurrentRule(emptyRule);
  };

  const editRule = (index) => {
    setCurrentRule({ ...rules[index] });
    setEditingRuleIndex(index);
  };

  const deleteRule = (index) => {
    setRules((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    const dateValue = e.currentTarget.elements.namedItem('date').value;
    const eventDate = new Date(`${dateValue}+05:30`);
    if (!Number.isFinite(eventDate.getTime())) return alert('Enter a valid event date and time (IST).');
    const endValue = e.currentTarget.elements.namedItem('endDate').value;
    const endDate = endValue ? new Date(`${endValue}+05:30`) : null;
    if (endDate && (!Number.isFinite(endDate.getTime()) || endDate < eventDate)) return alert('To date and time must be on or after From date and time.');
    if (new Blob([form.landingHtml || '']).size > MAX_EVENT_HTML_BYTES) return alert('HTML must be 20 MB or smaller.');
    if (!form.registrationEnabled && !form.landingHtml?.trim()) return alert('Upload or paste HTML for an information-only page.');
    setSubmitting(true);

    const cleanedFeeOptions = rules.map((rule) => ({
      ...rule,
      fee: parseFloat(rule.fee),
      conditions: rule.conditions,
      logic: rule.logic,
      currency: rule.currency || 'INR',
    }));

    const body = {
      ...form,
      fee: form.registrationEnabled ? Number(form.fee) : 0,
      date: eventDate.toISOString(),
      endDate: endDate?.toISOString() || null,
      formFields: form.registrationEnabled ? form.formFields : [],
      feeOptions: form.registrationEnabled && cleanedFeeOptions.length ? { options: cleanedFeeOptions } : undefined,
    };

    try {
      const res = await fetch(`${API_BASE}/events`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('admin_token')}`,
        },
        body: JSON.stringify(body),
      });

      const data = await handleApiResponse(res);
      navigate('/admin/dashboard');
    } catch (err) {
      console.error(err);
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const getFieldOptions = (fieldName) => {
    const field = form.formFields.find((f) => f.name === fieldName);
    return field && (field.type === 'radio' || field.type === 'select') ? field.options || [] : [];
  };

  const renderValueInput = (fieldName, value, onChange) => {
    const options = getFieldOptions(fieldName);
    if (options.length > 0) {
      return (
        <select value={value} onChange={onChange} className="border p-1 w-full rounded-md">
          <option value="">Select Value</option>
          {options.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      );
    }

    return (
      <input
        placeholder="Value"
        value={value}
        onChange={onChange}
        className="border p-1 w-full rounded-md"
      />
    );
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-6 rounded-2xl border border-slate-200 bg-gradient-to-r from-red-50 via-white to-amber-50 p-5 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Create Event</h2>
            <p className="mt-1 text-sm text-slate-600">
              Load the ICS preset to prefill the MDP programme, payment slabs, and registration fields.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setForm({
                title: ICS_CONFERENCE_TEMPLATE.title,
                slug: ICS_CONFERENCE_TEMPLATE.slug,
                date: ICS_CONFERENCE_TEMPLATE.date,
                endDate: '',
                venue: ICS_CONFERENCE_TEMPLATE.venue,
                audienceHeading: '',
                audienceDetails: '',
                fee: ICS_CONFERENCE_TEMPLATE.fee,
                institute: ICS_CONFERENCE_TEMPLATE.institute,
                landingHtml: '',
                emailTemplate: null,
                registrationEnabled: true,
                formFields: ICS_CONFERENCE_TEMPLATE.formFields,
              });
              setRules(ICS_CONFERENCE_TEMPLATE.rules);
              setFieldInput(emptyFieldInput);
              setCurrentRule(emptyRule);
              setEditingFieldIndex(null);
              setEditingRuleIndex(null);
            }}
            className="ml-2 rounded-xl bg-blue-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-800"
          >
            Load ICS Conference Preset
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input name="title" placeholder="Title" value={form.title} onChange={handleChange} className="border p-2 w-full rounded-md" required />
        <input name="slug" placeholder="Slug" value={form.slug} onChange={handleChange} className="border p-2 w-full rounded-md" required />
        <label className="block text-sm font-semibold">From date &amp; time (IST)
          <input name="date" type="datetime-local" value={form.date} onChange={handleChange} onInput={handleChange} className="border p-2 w-full rounded-md mt-1" required />
        </label>
        <label className="block text-sm font-semibold">To date &amp; time (IST, optional)
          <input name="endDate" type="datetime-local" value={form.endDate} min={form.date || undefined} onChange={handleChange} onInput={handleChange} className="border p-2 w-full rounded-md mt-1" />
          <span className="block mt-1 text-sm font-normal text-slate-500">Leave blank for a single date. Fill in both dates to display a range.</span>
        </label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input name="venue" placeholder="Venue" value={form.venue} onChange={handleChange} className="border p-2 w-full rounded-md" required />
          <select aria-label="Assigned institute and payment gateway" name="institute" value={form.institute} onChange={handleChange} className="border p-2 w-full rounded-md font-bold" required>
            <option value="">Select institute / gateway</option>
            {institutes.map(s => <option key={s.code} value={s.code}>{s.code} — {s.name}{s.ready ? '' : ' (payment not configured)'}</option>)}
          </select>
        </div>
        {settingsError && <p role="alert" className="text-red-700 text-sm">{settingsError}</p>}
        <label className="block text-sm font-semibold">Page purpose
          <select value={form.registrationEnabled ? 'registration' : 'information'} onChange={e => setForm(p => ({ ...p, registrationEnabled: e.target.value === 'registration' }))} className="block w-full border rounded-md p-2 mt-1">
            <option value="registration">Event with registration (free or paid)</option>
            <option value="information">Information page only — no registration or payment</option>
          </select>
        </label>
        <EventHtmlEditor value={form.landingHtml} onChange={landingHtml => setForm(p => ({ ...p, landingHtml }))} />
        <EventAudienceEditor value={form} onChange={changes => setForm(p => ({ ...p, ...changes }))} />
        {form.registrationEnabled && <EventEmailTemplateEditor value={form.emailTemplate} onChange={emailTemplate => setForm(p => ({ ...p, emailTemplate }))} />}
        <fieldset disabled={!form.registrationEnabled} hidden={!form.registrationEnabled} className="space-y-4">
        <input name="fee" type="number" min="0" step="1" value={form.fee ?? ''} placeholder="Default Fee (0 for free registration)" onChange={handleChange} className="border p-2 w-full rounded-md" required />

        <div className="border p-4 rounded bg-gray-50 mt-4">
          <h4 className="font-semibold mb-2">Add Form Field</h4>
          <input
            placeholder="Field Name"
            value={fieldInput.name}
            onChange={(e) => setFieldInput({ ...fieldInput, name: e.target.value })}
            className="w-full p-2 border rounded mb-2"
          />
          <input
            placeholder="Field Label"
            value={fieldInput.label}
            onChange={(e) => setFieldInput({ ...fieldInput, label: e.target.value })}
            className="w-full p-2 border rounded mb-2"
          />
          <select
            value={fieldInput.type}
            onChange={(e) => setFieldInput({ ...fieldInput, type: e.target.value })}
            className="w-full p-2 border rounded mb-2"
          >
            <option value="text">Text</option>
            <option value="email">Email</option>
            <option value="tel">Phone</option>
            <option value="checkbox">Checkbox</option>
            <option value="radio">Radio</option>
            <option value="select">Dropdown</option>
            <option value="textarea">Textarea</option>
          </select>
          {(fieldInput.type === 'radio' || fieldInput.type === 'select') && (
            <input
              placeholder="Comma separated options"
              value={fieldInput.options}
              onChange={(e) => setFieldInput({ ...fieldInput, options: e.target.value })}
              className="w-full p-2 border rounded mb-2"
            />
          )}
          <label className="inline-flex items-center mb-2">
            <input
              type="checkbox"
              checked={fieldInput.required}
              onChange={(e) => setFieldInput({ ...fieldInput, required: e.target.checked })}
            />
            <span className="ml-2">Required</span>
          </label>
          <button type="button" onClick={addFormField} className="ml-4 bg-blue-600 text-white px-4 py-1 rounded">
            {editingFieldIndex !== null ? 'Update Field' : 'Add Field'}
          </button>
          {form.formFields.length > 0 && (
            <div className="mt-4">
              <h4 className="font-semibold mb-2">Added Fields:</h4>
              <ul className="space-y-2">
                {form.formFields.map((field, index) => (
                  <li key={index} className="bg-gray-100 p-2 rounded flex justify-between items-center">
                    <span>{field.label} ({field.name}) - {field.type}{field.required ? ' *' : ''}</span>
                    <div>
                      <button
                        type="button"
                        onClick={() => {
                          setFieldInput({
                            name: field.name,
                            label: field.label,
                            type: field.type,
                            required: field.required,
                            options: field.options ? field.options.join(', ') : '',
                          });
                          setEditingFieldIndex(index);
                        }}
                        className="text-blue-600 mr-2"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setForm((prev) => ({
                            ...prev,
                            formFields: prev.formFields.filter((_, i) => i !== index),
                          }));
                          if (editingFieldIndex === index) {
                            setFieldInput(emptyFieldInput);
                            setEditingFieldIndex(null);
                          }
                        }}
                        className="text-red-600"
                      >
                        Delete
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <h3 className="font-semibold mt-6">Define Fee Rule</h3>
        <div className="border p-4 mb-4 bg-gray-100 rounded">
          <h4 className="font-semibold mb-2">{editingRuleIndex !== null ? 'Edit Rule' : 'New Rule'}</h4>
          <div className="mb-2">
            <label className="block mb-1 font-medium">Logic for Conditions</label>
            <select
              value={currentRule.logic}
              onChange={(e) => setCurrentRule((prev) => ({ ...prev, logic: e.target.value }))}
              className="border p-2 w-full rounded-md"
            >
              <option value="AND">AND</option>
              <option value="OR">OR</option>
            </select>
          </div>
          {currentRule.conditions.map((cond, condIdx) => (
            <div key={condIdx} className="flex space-x-2 mb-2 items-center">
              <select
                value={cond.field}
                onChange={(e) => updateCondition(condIdx, 'field', e.target.value)}
                className="border p-2 w-1/2 rounded-md"
              >
                <option value="">Select Field</option>
                {form.formFields.map((f) => (
                  <option key={f.name} value={f.name}>
                    {f.label}
                  </option>
                ))}
              </select>
              {renderValueInput(
                cond.field,
                cond.value,
                (e) => updateCondition(condIdx, 'value', e.target.value)
              )}
              {currentRule.conditions.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeCondition(condIdx)}
                  className="text-red-600 text-sm"
                >
                  Remove
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={addCondition}
            className="text-blue-600 text-sm mb-2"
          >
            + Add Condition
          </button>
          <input
            type="number"
            placeholder="Fee"
            value={currentRule.fee}
            onChange={(e) => setCurrentRule((prev) => ({ ...prev, fee: e.target.value }))}
            className="border p-2 w-full mb-2 rounded-md"
          />
          <select
            value={currentRule.currency}
            onChange={(e) => setCurrentRule((prev) => ({ ...prev, currency: e.target.value }))}
            className="border p-2 w-full mb-2 rounded-md"
          >
            <option value="INR">INR</option>
            <option value="USD">USD</option>
          </select>
          <button type="button" onClick={saveRule} className="bg-yellow-600 text-white px-4 py-1 rounded mt-2">
            {editingRuleIndex !== null ? 'Update Rule' : 'Save Rule'}
          </button>
          {editingRuleIndex !== null && (
            <button
              type="button"
              onClick={() => {
                setCurrentRule(emptyRule);
                setEditingRuleIndex(null);
              }}
              className="ml-2 bg-gray-600 text-white px-4 py-1 rounded mt-2"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="mt-4">
          <h4 className="font-semibold">Defined Rules:</h4>
          {rules.length === 0 ? (
            <p className="text-gray-600">No rules defined.</p>
          ) : (
            <ul className="space-y-2">
              {rules.map((rule, index) => (
                <li key={index} className="bg-gray-100 p-2 rounded flex justify-between items-center">
                  <span>
                    {rule.conditions
                      .map((cond) => `${form.formFields.find((f) => f.name === cond.field)?.label || cond.field} = ${cond.value}`)
                      .join(` ${rule.logic} `)} -&gt; {rule.fee} {rule.currency}
                  </span>
                  <div>
                    <button
                      type="button"
                      onClick={() => editRule(index)}
                      className="text-blue-600 mr-2"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteRule(index)}
                      className="text-red-600"
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        </fieldset>
        <button type="submit" disabled={submitting || !!settingsError || !institutes.length} className="bg-red-600 text-white px-4 py-2 rounded mt-4 disabled:opacity-50">
          {submitting ? 'Creating...' : 'Create Event'}
        </button>
      </form>
    </div>
  );
}
