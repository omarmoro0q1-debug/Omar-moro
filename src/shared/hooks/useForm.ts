/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * useForm Hook - Advanced form state management with validation
 */

import { useState, useCallback, useRef } from 'react';
import { ZodSchema, ZodError } from 'zod';
import { formatValidationError } from '../utils';

export interface UseFormOptions<T> {
  initialValues: T;
  validationSchema?: ZodSchema;
  onSubmit?: (values: T) => Promise<void> | void;
  onError?: (errors: Record<string, string>) => void;
  resetOnSuccess?: boolean;
}

interface FieldError {
  message: string;
  touched: boolean;
}

export function useForm<T extends Record<string, any>>(options: UseFormOptions<T>) {
  const { initialValues, validationSchema, onSubmit, onError, resetOnSuccess = true } = options;

  const [values, setValues] = useState<T>(initialValues);
  const [errors, setErrors] = useState<Record<string, FieldError>>({});
  const [touched, setTouched] = useState<Record<keyof T, boolean>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isValid, setIsValid] = useState(true);
  const formRef = useRef<HTMLFormElement>(null);

  const validateField = useCallback(
    async (fieldName: keyof T, fieldValue: any): Promise<string | undefined> => {
      if (!validationSchema) return undefined;

      try {
        // Validate individual field if possible, otherwise validate full object
        const testData = { ...values, [fieldName]: fieldValue };
        await validationSchema.parseAsync(testData);
        return undefined;
      } catch (err) {
        if (err instanceof ZodError) {
          const fieldError = err.errors.find((e) => e.path[0] === fieldName);
          return fieldError ? fieldError.message : undefined;
        }
        return 'Validation failed';
      }
    },
    [values, validationSchema]
  );

  const validateForm = useCallback(async (): Promise<boolean> => {
    if (!validationSchema) return true;

    try {
      await validationSchema.parseAsync(values);
      setErrors({});
      setIsValid(true);
      return true;
    } catch (err) {
      if (err instanceof ZodError) {
        const newErrors: Record<string, FieldError> = {};
        err.errors.forEach((error) => {
          const fieldName = String(error.path[0]);
          newErrors[fieldName] = {
            message: error.message,
            touched: touched[fieldName as keyof T] || false,
          };
        });
        setErrors(newErrors);
        setIsValid(false);
        onError?.(Object.fromEntries(Object.entries(newErrors).map(([k, v]) => [k, v.message])));
        return false;
      }
      return false;
    }
  }, [values, validationSchema, touched, onError]);

  const handleChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      const { name, value, type } = e.target;
      const fieldValue = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value;

      setValues((prev) => ({
        ...prev,
        [name]: fieldValue,
      }));

      // Clear error when user starts typing
      if (errors[name]) {
        const fieldError = await validateField(name as keyof T, fieldValue);
        if (!fieldError) {
          setErrors((prev) => {
            const newErrors = { ...prev };
            delete newErrors[name];
            return newErrors;
          });
        } else {
          setErrors((prev) => ({
            ...prev,
            [name]: { message: fieldError, touched: true },
          }));
        }
      }
    },
    [errors, validateField]
  );

  const handleBlur = useCallback(
    async (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      const { name } = e.target;
      setTouched((prev) => ({
        ...prev,
        [name]: true,
      }));

      const fieldError = await validateField(name as keyof T, values[name as keyof T]);
      if (fieldError) {
        setErrors((prev) => ({
          ...prev,
          [name]: { message: fieldError, touched: true },
        }));
      }
    },
    [values, validateField]
  );

  const handleSubmit = useCallback(
    async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      setIsSubmitting(true);

      const isFormValid = await validateForm();
      if (!isFormValid) {
        setIsSubmitting(false);
        return;
      }

      try {
        await onSubmit?.(values);
        if (resetOnSuccess) {
          setValues(initialValues);
          setErrors({});
          setTouched({});
        }
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Submission failed';
        setErrors({
          submit: { message: errorMessage, touched: true },
        });
      } finally {
        setIsSubmitting(false);
      }
    },
    [validateForm, onSubmit, resetOnSuccess, initialValues]
  );

  const resetForm = useCallback(() => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
    setIsValid(true);
  }, [initialValues]);

  const setFieldValue = useCallback((name: keyof T, value: any) => {
    setValues((prev) => ({
      ...prev,
      [name]: value,
    }));
  }, []);

  const setFieldError = useCallback((name: string, message: string) => {
    setErrors((prev) => ({
      ...prev,
      [name]: { message, touched: true },
    }));
  }, []);

  return {
    values,
    errors,
    touched,
    isSubmitting,
    isValid,
    formRef,
    handleChange,
    handleBlur,
    handleSubmit,
    resetForm,
    setFieldValue,
    setFieldError,
    validateForm,
  };
}
