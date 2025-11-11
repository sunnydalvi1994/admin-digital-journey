import React, {
  useEffect,
  useMemo,
  useState,
  useCallback,
  useRef,
  useImperativeHandle,
  forwardRef
} from 'react';
import { Grid, Button, TextField } from '@mui/material';
import { useFormContext, Controller } from 'react-hook-form';
import handleVAPT from '../../utils/globalValidation.js';
import '../../styles/components/formAndButtons.css';
import OtpVerificationModal from '../../components/OtpVerificationModal';
import LoaderWrapper from '../../components/LoaderWrapper';
import { LocalizationProvider, DatePicker } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';
import { homePage, OtpVerifyApis } from '../../utils/Api.js';
import { toasterControl } from '../../components/ToasterControl.js';
import { fireApi } from '../../utils/FireApi.js';
import { ClientId } from '../../utils/Config.js';
import { validateFormFields } from '../../utils/CommonFunctions.js';

const BasicDetailsFormTwo = forwardRef(
  ({ setStep, consentUserData, setIsStepValid, handleAddressUpdate }, ref) => {
    // export default function BasicDetailsFormTwo({ consentUserData, setAddressDetails, setStep }) {
    const { control, watch, trigger, setValue, formState, setError, getValues } = useFormContext();
    const mySelectedDoc = watch('kycDocument') || 'AADHAR';

    const [emailOtpModalOpen, setEmailOtpModalOpen] = useState(false);
    const [emailVerified, setEmailVerified] = useState(false);
    const [emailForOTP, setEmailForOTP] = useState('');
    // const [selectedDoc, setSelectedDoc] = useState('AADHAR');
    const [kycVerified, setKycVerified] = useState(false);
    const [kycOtpModalOpen, setKycOtpModalOpen] = useState(false);
    const [kycNumberValue, setKycNumberValue] = useState('');
    const [loading, setLoading] = useState(true);
    const [isError, setIsError] = useState(false);

    const mobileForOTP = sessionStorage.getItem('mobileForOTP');

    console.log("emailVerified", emailVerified)

    // ---------------------------
    // Debounce logic for KYC validation
    // ---------------------------
    const debounce = (fn, delay) => {
      let timer;
      return (...args) => {
        clearTimeout(timer);
        timer = setTimeout(() => fn(...args), delay);
      };
    };

    const debouncedTrigger = useRef(
      debounce((value) => {
        setKycNumberValue(value);
        trigger('kycNumber');
      }, 300)
    ).current;

    const isValid = useMemo(() => {
      if (!kycNumberValue || kycNumberValue.trim() === '') return false;

      const result = handleVAPT(
        { target: { value: kycNumberValue } },
        mySelectedDoc.toUpperCase(),
        '',
        mySelectedDoc === 'AADHAR'
          ? 'AADHAR'
          : mySelectedDoc === 'PAN'
            ? 'PAN'
            : mySelectedDoc.toUpperCase()
      );

      return result === true; // ✅ valid only if handleVAPT returns true
    }, [kycNumberValue, mySelectedDoc]);

    useEffect(() => {
      const isValidData = !isError && kycVerified;
      setIsStepValid(isValidData);
    }, [isError, kycVerified]);

    // ---------------------------
    // Store fullName in sessionStorage without causing rerenders
    // ---------------------------
    useEffect(() => {
      setValue('kycDocument', 'AADHAR');
      const fullName = getValues('fullName');
      if (fullName) sessionStorage.setItem('fullName', fullName);
    }, []);

    // ---------------------------
    // Handlers
    // ---------------------------
    const handleEmailVerify = useCallback(
      (otp) => {
        setEmailVerified(true);
        setEmailOtpModalOpen(false);

        setValue('kycVerified', true, { shouldValidate: true });
        trigger('kycNumber');
      },
      [setValue, trigger]
    );

    const handleKycChange = useCallback(
      (e, fieldOnChange) => {
        fieldOnChange(e);
        setKycVerified(false);
        debouncedTrigger(e.target.value);
      },
      [debouncedTrigger]
    );

    const handleDocChange = useCallback(
      (e, fieldOnChange) => {
        fieldOnChange(e);
        // setSelectedDoc(e.target.value);
        setKycVerified(false);
        setValue('kycNumber', '');
      },
      [setValue]
    );

    // KYC OTP
    const sendKycDocOtp = useCallback(async () => {
      const appId = JSON.parse(localStorage.getItem('mobileRes'));

      if (mySelectedDoc === 'AADHAR') {
        setKycOtpModalOpen(true);
        const finalData = {
          aadharNumber: Number(watch('kycNumber')) || 0,
          applicationId: appId?.applicationId
        };

        setLoading(true);
        const res = await fireApi({
          endpoint: OtpVerifyApis?.aadharOtp,
          payload: finalData
        });
        setLoading(false);

        if (res?.success) {
          toasterControl.success(res?.message || 'OTP resent successfully!');
        } else {
          toasterControl.error(res?.message);
        }
      } else if (mySelectedDoc === 'PAN') {
        verifyKycPanApi();
      } else if (mySelectedDoc === 'PASSPORT') {
        verifyKycvPassportApi();
      }
    }, [watch, mySelectedDoc]);

    // verify Aadhar OTP
    const verifyKycAadharOtp = useCallback(
      async (otpData) => {
        const appId = JSON.parse(localStorage.getItem('mobileRes'));

        const finalData = {
          applicationId: appId?.applicationId,
          clientId: ClientId,
          otp: otpData,
          aadharNumber: Number(watch('kycNumber')) || 0
        };

        setLoading(true);
        const res = await fireApi({
          endpoint: OtpVerifyApis?.verifyAadharOtp,
          payload: finalData
        });
        setLoading(false);

        if (res?.success) {
          const rawData = res?.data?.data || res?.data || {};
          setKycOtpModalOpen(false);
          setKycVerified(true);
        } else {
          toasterControl.error(res?.message);
        }
      },
      [watch]
    );

    // verify Pan
    const verifyKycPanApi = useCallback(
      async (otpData) => {
        const appId = JSON.parse(localStorage.getItem('mobileRes'));

        // ✅ Validate required fields
        const isValid = validateFormFields(
          [
            { name: 'fullName', label: 'Full Name' },
            { name: 'dob', label: 'Date of Birth' }
          ],
          watch,
          setError
        );

        // 🚫 Stop execution if validation failed
        if (!isValid) return;

        const finalData = {
          applicationId: appId?.applicationId,
          clientId: ClientId,
          name: watch('fullName') || '',
          pan: watch('kycNumber') || '',
          dob: dayjs(watch('dob')).format('DD-MM-YYYY') || ''
        };

        setLoading(true);
        const res = await fireApi({
          endpoint: OtpVerifyApis?.verifyPan,
          payload: finalData
        });
        setLoading(false);

        if (res?.success) {
          const rawData = res?.data?.data || res?.data || {};
          setKycVerified(true);
          toasterControl.success(rawData?.message);
        } else {
          toasterControl.error(res?.message);
        }
      },
      [watch]
    );

    // verify Passport
    const verifyKycvPassportApi = useCallback(
      async (otpData) => {
        const appId = JSON.parse(localStorage.getItem('mobileRes'));

        const isValid = validateFormFields(
          [
            { name: 'fullName', label: 'Full Name' },
            { name: 'dob', label: 'Date of Birth' }
          ],
          watch,
          setError
        );

        if (!isValid) return; // stop if invalid

        const finalData = {
          applicationId: appId?.applicationId,
          clientId: ClientId,
          name: watch('fullName') || '',
          passportNo: watch('kycNumber') || '',
          dob: dayjs(watch('dob')).format('DD-MM-YYYY') || '',
          borrowerName: 'AKASH SHIRKE'
        };

        setLoading(true);
        const res = await fireApi({
          endpoint: OtpVerifyApis?.verifyPassport,
          payload: finalData
        });
        setLoading(false);

        if (res?.success) {
          const rawData = res?.data?.data || res?.data || {};
          setKycVerified(true);
          toasterControl.success(rawData?.message);
        } else {
          toasterControl.error(res?.message);
        }
      },
      [watch]
    );

    // save address details
    const saveAddressDetails = useCallback(async () => {
      const appId = JSON.parse(localStorage.getItem('mobileRes'));

      const isValid = validateFormFields(
        [
          { name: 'fullName', label: 'Full Name' },
          { name: 'email', label: 'Email' },
          { name: 'panNumber', label: 'PAN Number' },
          { name: 'dob', label: 'Date of Birth' }
        ],
        watch,
        setError
      );

      if (!isValid) return;

      const finalData = {
        applicationId: appId?.applicationId,
        // applicationId: 'TW0411258313',
        fullName: watch('fullName') || '',
        panNumber: watch('panNumber') || '',
        email: watch('email') || '',
        dob: dayjs(watch('dob')).format('YYYY-MM-DD')
      };

      setLoading(true);
      const res = await fireApi({
        endpoint: homePage?.fetchAddress,
        payload: finalData
      });
      setLoading(false);

      if (res?.success) {
        const rawData = res?.data?.data || res?.data || {};
        handleAddressUpdate(rawData);
        toasterControl.success(res?.message || 'Saved successfully!');
        setStep((prev) => prev + 1);
      } else {
        toasterControl.error(res?.message);
      }
    }, [watch]);

    useImperativeHandle(ref, () => ({
      callAddressFunction: saveAddressDetails
    }));

    // Send Email OTP API
    const sendEmailOtpApi = useCallback(async (emailValue) => {
      const appId = JSON.parse(localStorage.getItem("mobileRes"));

      const finalData = {
        applicationId: appId?.applicationId,
        clientId: ClientId,
        emailId: emailValue,
      };

      console.log("finalData", finalData)

      setLoading(true);
      const res = await fireApi({
        endpoint: OtpVerifyApis?.emailOtp,
        payload: finalData,
      });
      setLoading(false);

      if (res?.success) {
        toasterControl.success(res?.message || "OTP sent successfully!");
        setEmailOtpModalOpen(true);
        setEmailForOTP(emailValue);
      } else {
        toasterControl.error(res?.message || "Failed to send OTP.");
      }
    }, []);

    // verify Email OTP API

    const verifyEmailOtpApi = useCallback(async (enteredOtp) => {
      const appId = JSON.parse(localStorage.getItem('mobileRes'));

      const finalData = {
        applicationId: appId?.applicationId,
        clientId: ClientId,
        emailId: emailForOTP,  // value stored when sending OTP
        otp: enteredOtp
      };

      setLoading(true);
      const res = await fireApi({
        endpoint: OtpVerifyApis?.verifyEmailOtp,
        payload: finalData,
      });
      setLoading(false);

      if (res?.status === "success" || res?.success) {
        toasterControl.success(res?.message || "Email verified successfully!");
        setEmailVerified(true);
        setEmailOtpModalOpen(false);
      } else {
        toasterControl.error(res?.message || "Invalid OTP, please try again.");
      }
    }, [emailForOTP]);

    useEffect(() => {
      const timer = setTimeout(() => setLoading(false), 1000);
      return () => clearTimeout(timer);
    }, []);

    useEffect(() => {
      // Check if there are any errors in the form
      const hasErrors = Object.keys(formState.errors).length > 0;
      setIsError(hasErrors);
    }, [formState]);

    useEffect(() => {
      if (consentUserData) {
        setValue('fullName', consentUserData?.fullName);
        setValue('panNumber', consentUserData?.panNumber);
        setValue('dob', dayjs(consentUserData?.dateOfBirth, 'DD-MM-YYYY'));
        setValue('email', consentUserData?.email);
        setValue('kycNumber', consentUserData?.kycIdentityNumber || null);
        setValue('kycDocument', consentUserData?.kycDocumentType || 'AADHAR');
        setEmailVerified(consentUserData?.emailVerified);
        setKycVerified(consentUserData?.kycVerified);
        // setKycVerified(true);
        // setSelectedDoc(consentUserData?.kycDocumentType || 'AADHAR'); // Documents
      }
    }, [consentUserData]);

    return (
      <LoaderWrapper loading={loading}>
        <div className="form-container">
          <Grid container spacing={2} direction="column">
            <div className="section-title">About You</div>
            <br />

            {/* Full Name */}
            <Grid item size={{ xs: 12, sm: 8, md: 6 }}>
              <Controller
                name="fullName"
                control={control}
                rules={{
                  required: 'Full Name is required',
                  validate: (value) => {
                    if (!value) return true;

                    // 1️⃣ Allow only alphabets and spaces
                    const regex = /^[A-Za-z ]+$/;
                    if (!regex.test(value)) {
                      return 'Only alphabets and spaces are allowed';
                    }

                    // 2️⃣ Prevent consecutive spaces
                    if (/\s{2,}/.test(value)) {
                      return 'Multiple consecutive spaces are not allowed';
                    }

                    // 3️⃣ Prevent only spaces
                    if (/^\s+$/.test(value)) {
                      return 'Name cannot contain only spaces';
                    }

                    // 4️⃣ Length check (optional but recommended)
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
                        // ✅ Block invalid characters as user types
                        const value = e.target.value.replace(/[^A-Za-z ]/g, '');
                        field.onChange(value);
                      }}
                    />
                    {fieldState.error && <span className="error">{fieldState.error.message}</span>}
                  </div>
                )}
              />
            </Grid>
            {/* PAN Number */}
            <Grid item size={{ xs: 12, sm: 8, md: 6 }}>
              <Controller
                name="panNumber"
                control={control}
                rules={{
                  required: 'PAN Number is required',
                  validate: (value) => {
                    if (!value) return true;

                    // PAN must match pattern: 5 letters + 4 digits + 1 letter
                    const regex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;

                    if (!regex.test(value)) {
                      return 'Invalid PAN format (e.g., ABCDE1234F)';
                    }

                    return true;
                  }
                }}
                render={({ field, fieldState }) => (
                  <div className="form-group">
                    <label>PAN Number</label>
                    <TextField
                      variant="standard"
                      fullWidth
                      {...field}
                      placeholder="Enter your PAN number"
                      className="custom-textfield"
                      inputProps={{ maxLength: 10 }}
                      onChange={(e) => {
                        // ✅ Force uppercase and remove invalid characters
                        let value = e.target.value.toUpperCase();
                        // Allow only letters and digits
                        value = value.replace(/[^A-Z0-9]/g, '');
                        field.onChange(value);
                      }}
                    />
                    {fieldState.error && <span className="error">{fieldState.error.message}</span>}
                  </div>
                )}
              />
            </Grid>
            {/* DOB */}
            <Grid item size={{ xs: 12, sm: 8, md: 6 }}>
              <Controller
                name="dob"
                control={control}
                rules={{
                  required: 'Date of Birth is required',
                  validate: (value) => {
                    if (!value) return 'Date of Birth is required';

                    const dob = dayjs(value);
                    if (!dob.isValid()) return 'Invalid Date of Birth';

                    const today = dayjs();
                    const age = today.diff(dob, 'year');

                    // ❌ Future date check
                    if (dob.isAfter(today)) {
                      return 'Date of Birth cannot be in the future';
                    }

                    // ❌ Minimum age check (must be at least 18)
                    if (age < 18) {
                      return 'You must be at least 18 years old';
                    }

                    // ❌ Maximum age check (must not exceed 60)
                    if (age > 60) {
                      return 'Users above 60 years are not eligible';
                    }

                    // ✅ Fallback to your existing VAPT validation logic
                    const fakeEvent = { target: { value: dob.format('YYYY-MM-DD') } };
                    const message = handleVAPT(fakeEvent, 'DOB', '', 'DATE_FIELD');
                    return message === '' || message;
                  }
                }}
                render={({ field, fieldState }) => (
                  <div className="form-group">
                    <label>Date of Birth</label>

                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                      <DatePicker
                        value={field.value || null}
                        onChange={(newValue) => {
                          field.onChange(newValue);
                          field.onBlur();
                        }}
                        disableFuture
                        minDate={dayjs().subtract(60, 'year')} // 🚫 older than 60 years disabled
                        maxDate={dayjs().subtract(18, 'year')} // 🚫 younger than 18 disabled
                        slotProps={{
                          textField: {
                            variant: 'standard',
                            fullWidth: true,
                            className: 'custom-textfield',
                            error: !!fieldState.error,
                            placeholder: 'Select your Date of Birth'
                          }
                        }}
                      />
                    </LocalizationProvider>

                    {fieldState.error && <span className="error">{fieldState.error.message}</span>}
                  </div>
                )}
              />
            </Grid>

            {/* Email */}
            <Grid item size={{ xs: 12, sm: 8, md: 6 }}>
              <Controller
                name="email"
                control={control}
                rules={{
                  required: 'Email is required',
                  validate: (value) => {
                    if (!value) return true;
                    const fakeEvent = { target: { value } };
                    const message = handleVAPT(fakeEvent, 'EMAIL', '', 'EMAIL_FIELD');
                    return message === '' || message;
                  }
                }}
                render={({ field, fieldState }) => {
                  const isValidEmail = field.value && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value);

                  return (
                    <div className="form-group mobile-group">
                      <label>Email</label>
                      <div className="mobile-input-container">
                        <TextField
                          type="email"
                          variant="standard"
                          fullWidth
                          {...field}
                          placeholder="Enter your email"
                          disabled={emailVerified}
                          className="custom-textfield"
                        />
                        <Button
                          variant="contained"
                          size="small"
                          onClick={() => {
                            setEmailOtpModalOpen(true);
                            sendEmailOtpApi(field.value);
                          }}
                          disabled={emailVerified || !isValidEmail}
                          className={`verify-btn ${emailVerified
                            ? 'verified'
                            : !field.value
                              ? 'disabled-initial'
                              : !isValidEmail
                                ? 'disabled-initial'
                                : ''
                            }`}
                        >
                          {emailVerified ? '✓ Verified' : 'Verify'}
                        </Button>
                      </div>
                      {fieldState.error && formState.touchedFields[field.name] && (
                        <span className="error">{fieldState.error.message}</span>
                      )}
                    </div>
                  );
                }}
              />

              <OtpVerificationModal
                title={`Email Verification`}
                open={emailOtpModalOpen}
                mobileNumber={emailForOTP}
                onClose={() => setEmailOtpModalOpen(false)}
                onVerify={(otp) => verifyEmailOtpApi(otp)}
                onResend={() => sendEmailOtpApi(emailForOTP)}
              // onVerify={handleEmailVerify}
              // onResend={() => console.log('Email OTP Resent to', emailForOTP)}
              />
            </Grid>

            {/* KYC Select + Verify */}
            <Grid item size={{ xs: 12, sm: 8, md: 6 }}>
              <Controller
                name="kycDocument"
                control={control}
                defaultValue="AADHAR"
                rules={{ required: 'KYC Document is required' }}
                render={({ field, fieldState }) => (
                  <div className="form-group plain-input-group">
                    <label>Select KYC Document</label>
                    <select
                      {...field}
                      onChange={(e) => handleDocChange(e, field.onChange)}
                      className="plain-select"
                    >
                      <option value="AADHAR">Aadhar Card</option>
                      <option value="PASSPORT">Passport</option>
                      <option value="driving_license">Driving License</option>
                      <option value="voter_id">Voter ID Card</option>
                      <option value="PAN">PAN Card</option>
                    </select>
                    {fieldState.error && formState.touchedFields[field.name] && (
                      <span className="error">{fieldState.error.message}</span>
                    )}
                  </div>
                )}
              />

              {mySelectedDoc && (
                <Controller
                  name="kycNumber"
                  control={control}
                  rules={{
                    required: `${mySelectedDoc.replace('_', ' ')} Number is required`,
                    validate: (value) => {
                      if (!value || value.trim() === '') {
                        return `${mySelectedDoc.replace('_', ' ')} Number is required`;
                      }
                      const fakeEvent = { target: { value } };
                      return (
                        handleVAPT(
                          fakeEvent,
                          mySelectedDoc.toUpperCase(),
                          '',
                          mySelectedDoc === 'AADHAR'
                            ? 'AADHAR'
                            : mySelectedDoc === 'PAN'
                              ? 'PAN'
                              : mySelectedDoc.toUpperCase()
                        ) || true
                      );
                    }
                  }}
                  render={({ field, fieldState }) => (
                    <div className="form-group plain-input-group" style={{ marginTop: '10px' }}>
                      <label>Enter {mySelectedDoc.replace('_', ' ').toUpperCase()} Number</label>
                      <div className="mobile-input-container">
                        <input
                          type="text"
                          {...field}
                          placeholder={`Enter your ${mySelectedDoc}`}
                          disabled={kycVerified}
                          onChange={(e) => handleKycChange(e, field.onChange)}
                          className="plain-input"
                        />
                        <Button
                          variant="contained"
                          size="small"
                          onClick={() => {
                            sendKycDocOtp();
                          }}
                          disabled={!isValid || kycVerified}
                          style={{ backgroundColor: kycVerified ? 'green' : undefined }}
                          className={`verify-btn ${!isValid && !kycVerified ? 'disabled-initial' : ''}`}
                        >
                          {kycVerified ? '✓ Verified' : 'Verify'}
                        </Button>
                      </div>
                      {fieldState.error && formState.touchedFields[field.name] && (
                        <span className="error">{fieldState.error.message}</span>
                      )}
                    </div>
                  )}
                />
              )}

              <OtpVerificationModal
                title={`${mySelectedDoc.replace('_', ' ').toUpperCase()} Verification`}
                message={`Enter the 6-digit OTP sent to your registered number linked with ${mySelectedDoc.charAt(0).toUpperCase() + mySelectedDoc.slice(1).toLowerCase()
                  }.`}
                docName={mySelectedDoc.replace('_', ' ')}
                open={kycOtpModalOpen}
                mobileNumber={mobileForOTP}
                onClose={() => setKycOtpModalOpen(false)}
                onVerify={(otpData) => verifyKycAadharOtp(otpData)}
                onResend={() => console.log('OTP Resent to', mobileForOTP)}
              />
            </Grid>
          </Grid>
        </div>
      </LoaderWrapper>
    );
  }
);

export default BasicDetailsFormTwo;
