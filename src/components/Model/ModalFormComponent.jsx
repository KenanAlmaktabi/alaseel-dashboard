import React, { useState, useRef } from 'react';
import {Chip, CircularProgress} from '@mui/material';
import SimplePagination from '../Pagination/SimplePagination';
import FormGroup from '@mui/material/FormGroup';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import './ModalFormComponent.css';
import AddIcon from '@mui/icons-material/Add';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import ListItemText from '@mui/material/ListItemText';
import {IMAGE_URL} from "../../config/server_config";

const ModalFormComponent = ({
                              onClose,
                              onSubmit,
                              formConfig = {},
                              initialData = {},
                              title = 'Add New Item',
    offerItems = []
                            }) => {
    const safeFormConfig = {
        hasImage: false,
        fields: [],
        submitText: 'Submit',
        isLoading: false,
        ...formConfig
    };

      const [formData, setFormData] = useState(() => {
        const data = {};
        if (safeFormConfig.fields && safeFormConfig.fields.length > 0) {
          safeFormConfig.fields.forEach(field => {
            if (field.type === 'checkbox-group') {
              const val = initialData[field.name];
              if (field.multiple) {
               
                if (Array.isArray(val)) {
                  data[field.name] = val.map(String);
                } else if (val) {
                  data[field.name] = [String(val)];
                } else {
                  data[field.name] = [];
                }
              } else {
              
                data[field.name] = val ? String(val) : '';
              }
            } else {
              data[field.name] = initialData[field.name] || '';
            }
          });
        }
        if (safeFormConfig.hasImage) {
          data.image = initialData.image || null;
        }
        return data;
      });

      const [preview, setPreview] = useState(() => {
        if (initialData.image) {
          if (typeof initialData.image === 'string') {
            return initialData.image.startsWith('http') ? initialData.image : `${IMAGE_URL}/${initialData.image}`;
          }
        }
        return null;
      });

      const fileInputRef = useRef(null);
      const [errors, setErrors] = useState({});

    
    const handleInputChange = (e) => {
        const { name, value, type, options } = e.target;

        if (type === 'select-multiple') {
            const selectedOptions = Array.from(options)
                .filter(option => option.selected)
                .map(option => option.value);
            setFormData(prev => ({ ...prev, [name]: selectedOptions }));
        } else {
            setFormData(prev => ({
                ...prev,
                [name]: value
            }));
        }
    };

      const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
          setFormData(prev => ({ ...prev, image: file }));
          const reader = new FileReader();
          reader.onloadend = () => {
            setPreview(reader.result);
          };
          reader.readAsDataURL(file);
        }
      };

      const triggerFileInput = () => {
        fileInputRef.current.click();
      };

    const validateForm = () => {
        const newErrors = {};

        if (safeFormConfig.fields && safeFormConfig.fields.length > 0) {
            safeFormConfig.fields.forEach(field => {
                if (field.type === 'custom' && field.name === 'items') {
                    if (!offerItems || offerItems.length === 0 || offerItems.some(item => !item.product)) {
                        newErrors[field.name] = field.errorMessage || `${field.label} is required`;
                    }
                }
                else {
                    const value = formData[field.name];
                    if (field.required && !field.hidden) {
                        if (field.multiple) {
                            if (!value || value.length === 0) {
                                newErrors[field.name] = field.errorMessage || `At least one ${field.label.toLowerCase()} must be selected`;
                            }
                        } else if (!value?.toString().trim()) {
                            newErrors[field.name] = field.errorMessage || `${field.label} is required`;
                        }
                    }

                  

                    if (field.validation) {
                        const isValid = field.validation(value, formData);
                        if (!isValid) {
                            newErrors[field.name] = field.validationMessage || `Invalid ${field.label}`;
                        }
                    }

                    if (safeFormConfig.hasImage && !formData.image) {
                        newErrors.image = 'Image is required';
                    }
                }
            });
        }
        if (safeFormConfig.hasImage) {
            if (!formData.image) {
                newErrors.image = 'Image is required';
            } else if (formData.image.size > 5 * 1024 * 1024) { 
                newErrors.image = 'Image must be less than 5MB';
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        console.log('Form data before validation:', formData);
        console.log('Offer items:', offerItems);

        if (validateForm()) {
            console.log('Submitting with:', {
                ...formData,
                items: offerItems
            });
            onSubmit({
                ...formData,
                items: offerItems
            });
        } else {
            console.log('Validation errors:', errors);
        }
    };

  const renderField = (field) => {
    const fieldHasError = errors[field.name];

    switch (field.type) {
        case 'select':
            return (
                <div className="form-group" key={field.name}>
                    <label>{field.label}</label>
                    <Select
                        name={field.name}
                        value={formData[field.name] || (field.multiple ? [] : '')}
                        onChange={handleInputChange}
                        multiple={field.multiple}
                        renderValue={(selected) => field.multiple ? selected.join(', ') : selected}
                        error={Boolean(fieldHasError)}
                        fullWidth
                    >
                        {!field.multiple && (
                            <MenuItem value="">
                                <em>Select {field.label.toLowerCase()}</em>
                            </MenuItem>
                        )}
                        {field.options.map(option => (
                            <MenuItem key={option.value} value={option.value}>
                                <ListItemText
                                    primary={
                                        <div style={{ display: 'flex', alignItems: 'center' }}>
                                            <span>{option.label}</span>
                                            {option.status && (
                                                <Chip
                                                    label={option.status}
                                                    size="small"
                                                    color={option.status === 'Active' ? 'success' : 'error'}
                                                    sx={{ ml: 1 }}
                                                />
                                            )}
                                        </div>
                                    }
                                    secondary={option.description}
                                />
                            </MenuItem>
                        ))}
                    </Select>
                    {fieldHasError && (
                        <span className="error-message">
          {errors[field.name]}
        </span>
                    )}
                </div>
            );
      case 'textarea':
        return (
            <div className="form-group" key={field.name}>
              <label>{field.label}:</label>
              <textarea
                  name={field.name}
                  value={formData[field.name]}
                  onChange={handleInputChange}
                  className={`description-style ${fieldHasError ? 'error' : ''}`}
                  style={{ height: field.height || '80px' }}
              />
              {fieldHasError && <span className="error-message">{errors[field.name]}</span>}
            </div>
        );
      case 'datetime-local':
        return (
            <div className="form-group" key={field.name}>
              <label>{field.label}:</label>
              <input
                  type="datetime-local"
                  name={field.name}
                  value={formData[field.name]}
                  onChange={handleInputChange}
                  className={fieldHasError ? 'error' : ''}
              />
              {fieldHasError && <span className="error-message">{errors[field.name]}</span>}
            </div>
        );
      case 'checkbox-group':
        return (
            field.isLoadingGroup ?
                (<CircularProgress size={16} />)
                : <div className="form-group" key={field.name}>
                  <label>{field.label}:</label>
                  <div className="checkbox-group-container">
                    <FormGroup>
                      {field.options.map(option => (
                          <FormControlLabel
                              key={option.value}
                              control={
                                <Checkbox
                                    checked={
                                      field.multiple
                                          ? formData[field.name]?.includes(option.value.toString()) || false
                                          : formData[field.name] === option.value.toString()
                                    }
                                    onChange={(e) => {
                                      const value = option.value.toString();
                                      if (field.multiple) {
                                        const newValue = formData[field.name] || [];
                                        const updatedValue = e.target.checked
                                            ? [...newValue, value]
                                            : newValue.filter(v => v !== value);
                                        setFormData(prev => ({
                                          ...prev,
                                          [field.name]: updatedValue
                                        }));
                                      } else {
                                        const newValue = e.target.checked ? value : '';
                                        setFormData(prev => ({
                                          ...prev,
                                          [field.name]: newValue
                                        }));
                                        
                                        if (field.onChange) {
                                          field.onChange(newValue);
                                        }
                                      }
                                    }}
                                />
                              }
                              label={option.label}
                          />
                      ))}
                </FormGroup>
                {field.pagination && (
                    <SimplePagination
                        count={field.pagination.totalPages}
                        page={field.pagination.page}
                        onChange={field.pagination.onChange}
                        pageSize={field.pagination.pageSize}
                    />
                )}
              </div>
              {fieldHasError && (
                  <span className="error-message">
                {errors[field.name]}
              </span>
              )}
            </div>
        );
      case 'custom':
        return (
            <div className="form-group" key={field.name}>
              {field.render}
            </div>
        );
      default:
        return (
            <div className="form-group" key={field.name}>
              <label>{field.label}:</label>
              <input
                  type={field.type || 'text'}
                  name={field.name}
                  value={formData[field.name]}
                  onChange={handleInputChange}
                  inputMode={field.inputMode}
                  className={fieldHasError ? 'error' : ''}
              />
              {fieldHasError && <span className="error-message">{errors[field.name]}</span>}
            </div>
        );
    }
  };

 
    const fieldsWithVisibility = safeFormConfig.fields.map(field => {
        if (field.name === 'discount') {
            return { ...field, hidden: formData.type !== '0' }; 
        }
        if (field.name === 'fixed_price') {
            return { ...field, hidden: formData.type !== '1' };
        }
        return field;
    });

  return (
      <div className="modal-overlay truck-form-modal">
        <div className="modal-content">
        <span className="close-button" onClick={onClose}>
          &times;
        </span>

          <h2 style={{ marginBottom: "20px" }}>{title}</h2>

          <div className="form-container">
            <div style={{ flex: safeFormConfig.fields?.length > 0 ? 1 : 'auto' }}>
              <form onSubmit={handleSubmit}>
              
                  {safeFormConfig.fields?.length > 0 && (
                      fieldsWithVisibility
                          .filter(field => !field.hidden)
                          .map(field => renderField(field))
                  )}

                {safeFormConfig.hasImage && (
                    <>
                      <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageChange}
                          ref={fileInputRef}
                          className="hidden-file-input"
                      />
                      <div className="image-upload-container" onClick={triggerFileInput}>
                        {preview ? (
                            <img src={preview} alt="Preview" className="preview-image" />
                        ) : (
                            <div className="add-image-button">
                              <AddIcon fontSize="large" />
                              <p>Click to upload image</p>
                            </div>
                        )}
                      </div>
                      {errors.image && (
                          <span className="error-message" style={{ display: 'block', textAlign: 'center',color: '#f44336' }}>
                      {errors.image}
                    </span>
                      )}
                    </>
                )}

                <button
                    type="submit"
                    className="submit-button"
                    disabled={safeFormConfig.isLoading}
                >
                  {safeFormConfig.isLoading ? (
                      <>
                        <CircularProgress size={20} color="inherit" />
                        <span style={{ marginLeft: '8px' }}>Processing...</span>
                      </>
                  ) : (
                      safeFormConfig.submitText
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
  );
};

export default ModalFormComponent;