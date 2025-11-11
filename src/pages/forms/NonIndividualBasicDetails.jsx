import React, { useEffect, useState } from 'react';
import { Grid, Button, TextField } from '@mui/material';
import { useFormContext, Controller } from 'react-hook-form';
import OtpVerificationModal from '../../components/OtpVerificationModal';
import handleVAPT from '../../utils/globalValidation.js';
import '../../styles/components/formAndButtons.css';
import { toast } from 'react-toastify';
import LoaderWrapper from '../../components/LoaderWrapper';

const formatIndianNumber = (num = '') => {
  const x = num.replace(/\D/g, '');
  return x.length > 3
    ? x.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + x.slice(-3)
    : x;
};

export default function NonIndividualBasicDetails() {
  const { control, clearErrors, formState } = useFormContext();

  const [otpModalOpen, setOtpModalOpen] = useState(false);
  const [mobileForOTP, setMobileForOTP] = useState('');
  const [verified, setVerified] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  const handleAmount = (field) => (e) => {
    const raw = e.target.value.replace(/,/g, '');
    const formatted = formatIndianNumber(raw);
    field.onChange(formatted);
  };

  return (
    <LoaderWrapper loading={loading}>
      <div className="form-container">
        <div className="section-title">Basic Details</div>
        <Grid container spacing={2} direction="column" sx={{ marginTop: '40px' }}>
          {/* Full Name */}
          <Grid item size={{ xs: 12, sm: 10, md: 5 }}>
            <Controller
              name="fullName"
              control={control}
              rules={{
                required: 'Full Name is required',
                validate: (value) => {
                  if (!value) return true;

                  const regex = /^[A-Za-z ]+$/;
                  if (!regex.test(value)) {
                    return 'Only alphabets and spaces are allowed';
                  }

                  if (/\s{2,}/.test(value)) {
                    return 'Multiple consecutive spaces are not allowed';
                  }

                  if (/^\s+$/.test(value)) {
                    return 'Name cannot contain only spaces';
                  }

                  if (value.length < 2) {
                    return 'Name must be at least 2 characters long';
                  }
                  if (value.length > 50) {
                    return 'Name cannot exceed 50 characters';
                  }

                  return true;
                }
              }}
              render={({ field, fieldState }) => (
                <div className="form-group">
                  <label>Full Name</label>
                  <TextField
                    variant="standard"
                    fullWidth
                    {...field}
                    placeholder="Enter your full name"
                    className="custom-textfield"
                    onChange={(e) => {
                      const value = e.target.value.replace(/[^A-Za-z ]/g, '');
                      field.onChange(value);
                    }}
                  />
                  {formState.touchedFields[field.name] && fieldState.error && (
                    <span className="error">{fieldState.error.message}</span>
                  )}
                </div>
              )}
            />
          </Grid>

          {/* Mobile with OTP Verification */}
          <Grid item size={{ xs: 12, sm: 10, md: 5 }}>
            <Controller
              name="mobile"
              control={control}
              rules={{
                required: 'Mobile number is required',
                validate: (value) => {
                  if (!value) return 'Mobile number is required';

                  if (!/^[0-9]{10}$/.test(value)) {
                    return 'Enter a valid 10-digit mobile number';
                  }

                  if (!verified) {
                    return 'Please verify your mobile number';
                  }

                  return true;
                }
              }}
              render={({ field, fieldState }) => {
                const isValidNumber = /^[0-9]{10}$/.test(field.value);

                return (
                  <div className="form-group mobile-group">
                    <label>Mobile Number</label>
                    <div className="mobile-input-container">
                      <TextField
                        variant="standard"
                        fullWidth
                        {...field}
                        disabled={verified}
                        placeholder="Enter your 10-digit mobile number"
                        className="custom-textfield"
                        error={!!fieldState.error}
                        helperText={fieldState.error?.message || ''}
                        inputProps={{
                          maxLength: 10,
                          inputMode: 'numeric',
                          pattern: '[0-9]*'
                        }}
                        onChange={(e) => {
                          const value = e.target.value.replace(/\D/g, '');
                          field.onChange(value);
                        }}
                      />

                      <Button
                        variant="contained"
                        size="small"
                        onClick={() => {
                          if (isValidNumber) {
                            setMobileForOTP(field.value);
                            sessionStorage.setItem('mobileForOTP', field.value);
                            setOtpModalOpen(true);
                          } else {
                            alert('Please enter a valid 10-digit mobile number');
                          }
                        }}
                        disabled={verified || !isValidNumber}
                        className={`verify-btn ${!isValidNumber && !verified ? 'disabled-initial' : ''}`}
                      >
                        {verified ? '✓ Verified' : 'Verify'}
                      </Button>
                    </div>
                  </div>
                );
              }}
            />

            <OtpVerificationModal
              open={otpModalOpen}
              mobileNumber={mobileForOTP}
              onClose={() => setOtpModalOpen(false)}
              onVerify={() => {
                setVerified(true);
                clearErrors('mobile');
                setOtpModalOpen(false);
                toast.success('📱 Mobile number verified!', {
                  autoClose: 2000,
                  position: 'bottom-right'
                });
              }}
              onResend={() => {
                toast.info('OTP resent successfully!', {
                  autoClose: 2000,
                  position: 'bottom-right'
                });
              }}
            />
          </Grid>

          {/* Loan Amount */}
          <Grid item size={{ xs: 12, sm: 10, md: 5 }}>
            <Controller
              name="loanAmount"
              control={control}
              rules={{
                required: 'Loan Amount is required',
                validate: (value) => {
                  if (!value) return true;
                  const fakeEvent = { target: { value } };
                  const message = handleVAPT(fakeEvent, 'LOAN_AMOUNT', '', 'AMOUNT_FIELD');
                  return message === '' || message;
                }
              }}
              render={({ field, fieldState }) => (
                <div className="form-group">
                  <label>Loan Amount</label>
                  <TextField
                    variant="standard"
                    fullWidth
                    {...field}
                    value={field.value || ''}
                    onChange={handleAmount(field)}
                    placeholder="Enter loan amount"
                    className="custom-textfield"
                  />
                  {formState.touchedFields[field.name] && fieldState.error && (
                    <span className="error">{fieldState.error.message}</span>
                  )}
                </div>
              )}
            />
          </Grid>

          {/* Business PAN Number */}
          <Grid item size={{ xs: 12, sm: 10, md: 5 }}>
            <Controller
              name="businessPanNumber"
              control={control}
              rules={{
                required: 'Business PAN Number is required',
                validate: (value) => {
                  if (!value) return true;

                  const regex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;

                  if (!regex.test(value)) {
                    return 'Invalid PAN format (e.g., ABCDE1234F)';
                  }

                  return true;
                }
              }}
              render={({ field, fieldState }) => (
                <div className="form-group">
                  <label>Business PAN Number</label>
                  <TextField
                    variant="standard"
                    fullWidth
                    {...field}
                    placeholder="Enter Business PAN number"
                    className="custom-textfield"
                    inputProps={{ maxLength: 10 }}
                    onChange={(e) => {
                      let value = e.target.value.toUpperCase();
                      value = value.replace(/[^A-Z0-9]/g, '');
                      field.onChange(value);
                    }}
                  />
                  {formState.touchedFields[field.name] && fieldState.error && (
                    <span className="error">{fieldState.error.message}</span>
                  )}
                </div>
              )}
            />
          </Grid>
        </Grid>
      </div>
    </LoaderWrapper>
  );
}
