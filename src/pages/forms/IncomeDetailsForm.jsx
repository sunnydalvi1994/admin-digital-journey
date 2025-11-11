import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useState } from 'react';
import { Grid, IconButton, Tooltip, Button, TextField } from '@mui/material';
import { useFormContext, Controller } from 'react-hook-form';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import OtpVerificationModal from '../../components/OtpVerificationModal';
import handleVAPT from '../../utils/globalValidation.js';
import '../../styles/components/formAndButtons.css';
import LoaderWrapper from '../../components/LoaderWrapper';
import { IncomeDetailsApi } from '../../utils/Api.js';
import { toasterControl } from '../../components/ToasterControl.js';
import { fireApi } from '../../utils/FireApi.js';
import { formatIndianNumber } from '../../utils/CommonFunctions.js';

// export default function IncomeDetailsForm({ incomeData, setStep }) {
const IncomeDetailsForm = forwardRef(({ incomeData, setStep, handleRecommendUpdate }, ref) => {
  const [uanOtpModalOpen, setUanOtpModalOpen] = useState(false);
  const [uanVerified, setUanVerified] = useState(false);
  const [setUanForOTP] = useState('');
  const [loading, setLoading] = useState(true);

  const mobileForOTP = sessionStorage.getItem('mobileForOTP');

  const { control, watch, setValue, formState } = useFormContext();
  const grossIncome = watch('grossIncome') || '';
  const bonusOvertime = watch('bonusOvertime') || '';
  const totalEmi = watch('totalEmi') || '';

  useEffect(() => {
    const parseValue = (val) => Number(val.replace(/,/g, '')) || 0;
    const balance = parseValue(grossIncome) - (parseValue(bonusOvertime) + parseValue(totalEmi));
    setValue('balanceInHand', balance > 0 ? formatIndianNumber(balance.toString()) : '0', {
      shouldValidate: true
    });
  }, [grossIncome, bonusOvertime, totalEmi, setValue]);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (incomeData) {
      console.log('incomeData', incomeData);

      if (incomeData?.empSubtype === 'EMPLOYED') {
        setValue('uan', incomeData?.incomeDetailsSalaried?.uanNo || '');
        setValue('employerName', incomeData?.incomeDetailsSalaried?.employerName || '');
        setValue('designation', incomeData?.incomeDetailsSalaried?.designation || '');
        setValue('grossIncome', incomeData?.incomeDetailsSalaried?.grossMonthlyIncome || '');
        setValue(
          'bonusOvertime',
          parseFloat(incomeData?.incomeDetailsSalaried?.bonusOvertime || 0).toFixed(2)
        );
        setValue('totalEmi', incomeData?.incomeDetailsSalaried?.emiFixedMonthlyPayments || '');
        setValue(
          'balanceInHand',
          parseFloat(incomeData?.incomeDetailsSalaried?.balanceInHand || 0).toFixed(2)
        );
      } else {
        setValue('firmName', incomeData?.firmName || '');
        setValue('gstNo', incomeData?.gstNo || '');
        setValue('grossIncome', incomeData?.grossIncome || '');
        setValue('taxableIncome', incomeData?.taxableIncome || '');
      }
    }
  }, [incomeData, setValue]);

  // save address details
  const saveIncomeDetails = useCallback(async () => {
    const appId = JSON.parse(localStorage.getItem('mobileRes'));

    // const isValid = validateFormFields(
    //   [
    //     { name: 'gender', label: 'Gender' },
    //     { name: 'houseOwnership', label: 'House Ownership' }
    //   ],
    //   watch,
    //   setError
    // );

    // if (!isValid) return;

    let finalData = {};

    if (incomeData?.empSubtype === 'EMPLOYED') {
      finalData = {
        applicationId: appId,
        applicationId: 'LN2410258053',
        incomeDetailsSalaried: {
          uanNo: watch('uan') || '',
          employerName: watch('employerName') || '',
          designation: watch('designation') || '',
          grossMonthlyIncome: watch('grossIncome') || 0,
          bonusOvertime: watch('bonusOvertime') || 0,
          emiFixedMonthlyPayments: watch('totalEmi') || 0,
          balanceInHand: watch('balanceInHand') || 0
        },
        incomeDetailsBusinessProffesional: null
      };
    } else {
      finalData = {
        applicationId: appId,
        applicationId: 'LN2410258053',
        incomeDetailsSalaried: null,
        incomeDetailsBusinessProffesional: {
          firmName: watch('firmName') || '',
          gstNo: watch('gstNo') || '',
          grossIncome: watch('grossIncome') || 0,
          taxableIncome: watch('taxableIncome') || 0
        }
      };
    }

    setLoading(true);
    const res = await fireApi({
      endpoint: IncomeDetailsApi?.saveIncomeFetchRecmd,
      payload: finalData
    });
    setLoading(false);

    if (res?.success) {
      const rawData = res?.data?.data || res?.data || {};
      handleRecommendUpdate(rawData);
      toasterControl.success(res?.message || 'Saved successfully!');
      setStep((prev) => prev + 1);
    } else {
      toasterControl.error(res?.message);
    }
  }, [watch, incomeData]);

  useImperativeHandle(ref, () => ({
    callIncomeSaveFunction: saveIncomeDetails
  }));

  return (
    <LoaderWrapper loading={loading}>
      <div className="form-container">
        <div className="section-title">Income Details</div>
        {/* {false ? ( */}
        {incomeData?.empSubtype === 'EMPLOYED' ? (
          <Grid container spacing={2} direction="column" sx={{ marginTop: '40px' }}>
            {/* UAN Field */}
            <Grid item size={{ xs: 12, sm: 10, md: 5 }}>
              <Controller
                name="uan"
                control={control}
                rules={{
                  validate: (value) => {
                    if (!value) return true; // optional field: skip if empty
                    const err = handleVAPT({ target: { value } }, 'UAN', '', 'TEXT_FIELD');
                    return err ? err : true;
                  }
                }}
                render={({ field }) => (
                  <div className="form-group mobile-group uan-group">
                    <label>UAN (Optional)</label>
                    <Tooltip title="UAN is usually printed on Salary Slip" arrow placement="top">
                      <IconButton size="small" className="uan-info-btn">
                        <InfoOutlinedIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>

                    <div className="mobile-input-container">
                      <TextField
                        variant="standard"
                        fullWidth
                        {...field}
                        placeholder="Enter Your UAN Number"
                        disabled={uanVerified}
                        className="custom-textfield"
                      />

                      <Button
                        variant="contained"
                        size="small"
                        onClick={() => {
                          setUanOtpModalOpen(true);
                          setUanForOTP(field.value);
                        }}
                        disabled={uanVerified}
                        className="verify-btn"
                      >
                        {uanVerified && field.value ? '✓ Verified' : 'Verify'}
                      </Button>
                    </div>
                    {/* 
                {formState.touchedFields[field.name] && fieldState.error && (
                  <span className="error">{fieldState.error.message}</span>
                )} */}
                  </div>
                )}
              />

              <OtpVerificationModal
                open={uanOtpModalOpen}
                mobileNumber={mobileForOTP}
                onClose={() => setUanOtpModalOpen(false)}
                onVerify={(otp) => {
                  console.log('Entered UAN OTP:', otp);
                  setUanVerified(true);
                  setUanOtpModalOpen(false);
                  setValue('uanVerified', true, { shouldValidate: true });
                }}
                onResend={() => {
                  console.log('UAN OTP Resent to', mobileForOTP);
                }}
              />
            </Grid>

            {/* Employer Name */}
            <Grid item size={{ xs: 12, sm: 10, md: 5 }}>
              <Controller
                name="employerName"
                control={control}
                rules={{
                  required: 'Employer Name is required',
                  validate: (value) => {
                    const err = handleVAPT({ target: { value } }, 'EMPLOYER_NAME', '', 'ALPHABET');
                    return err === undefined || err === true ? true : err;
                  }
                }}
                render={({ field, fieldState }) => (
                  <div className="form-group">
                    <label>Employer Name</label>
                    <TextField
                      variant="standard"
                      fullWidth
                      {...field}
                      placeholder="Enter Name"
                      className="custom-textfield"
                    />
                    {formState.touchedFields[field.name] && fieldState.error && (
                      <span className="error">{fieldState.error.message}</span>
                    )}
                  </div>
                )}
              />
            </Grid>

            {/* Designation */}
            <Grid item size={{ xs: 12, sm: 10, md: 5 }}>
              <Controller
                name="designation"
                control={control}
                rules={{
                  required: 'Designation is required',
                  validate: (value) => {
                    if (!value) return true;
                    const err = handleVAPT({ target: { value } }, 'DESIGNATION', '', 'ALPHABET');
                    return err === undefined || err === true ? true : err;
                  }
                }}
                render={({ field, fieldState }) => (
                  <div className="form-group">
                    <label>Designation</label>
                    <TextField
                      variant="standard"
                      fullWidth
                      {...field}
                      placeholder="Enter Designation"
                      className="custom-textfield"
                    />
                    {formState.touchedFields[field.name] && fieldState.error && (
                      <span className="error">{fieldState.error.message}</span>
                    )}
                  </div>
                )}
              />
            </Grid>

            {/* Gross Monthly Income */}
            <Grid item size={{ xs: 12, sm: 10, md: 5 }}>
              <Controller
                name="grossIncome"
                control={control}
                rules={{
                  required: 'Gross Income is required',
                  validate: (value) => {
                    if (!value) return true;
                    const err = handleVAPT(
                      { target: { value } },
                      'GROSS_INCOME',
                      '',
                      'AMOUNT_FIELD'
                    );
                    return err === undefined || err === true ? true : err;
                  }
                }}
                render={({ field, fieldState }) => (
                  <div className="form-group">
                    <label>Gross Monthly Income</label>
                    <TextField
                      variant="standard"
                      fullWidth
                      {...field}
                      value={field.value || ''}
                      onChange={(e) => field.onChange(formatIndianNumber(e.target.value))}
                      placeholder="Enter Gross Monthly Income"
                      className="custom-textfield"
                    />
                    {formState.touchedFields[field.name] && fieldState.error && (
                      <span className="error">{fieldState.error.message}</span>
                    )}
                  </div>
                )}
              />
            </Grid>

            {/* Bonus, Overtime */}
            <Grid item size={{ xs: 12, sm: 10, md: 5 }}>
              <Controller
                name="bonusOvertime"
                control={control}
                rules={{
                  validate: (value) => {
                    if (!value) return true;
                    const err = handleVAPT(
                      { target: { value } },
                      'BONUS_OVERTIME',
                      '',
                      'AMOUNT_FIELD'
                    );
                    return err || true;
                  }
                }}
                render={({ field, fieldState }) => (
                  <div className="form-group">
                    <label>Less: Bonus, Overtime, Arrears (one-time/ad-hoc)</label>
                    <TextField
                      variant="standard"
                      fullWidth
                      {...field}
                      value={field.value || ''}
                      onChange={(e) => field.onChange(formatIndianNumber(e.target.value))}
                      placeholder="Ex. 5,000"
                      className="custom-textfield"
                    />
                    {formState.touchedFields[field.name] && fieldState.error && (
                      <span className="error">{fieldState.error.message}</span>
                    )}
                  </div>
                )}
              />
            </Grid>

            {/* Total EMI */}
            <Grid item size={{ xs: 12, sm: 10, md: 5 }}>
              <Controller
                name="totalEmi"
                control={control}
                rules={{
                  validate: (value) => {
                    if (!value) return true;
                    const err = handleVAPT({ target: { value } }, 'TOTAL_EMI', '', 'AMOUNT_FIELD');
                    return err || true;
                  }
                }}
                render={({ field, fieldState }) => (
                  <div className="form-group">
                    <label>Less: Total EMI / Fixed Monthly Payments</label>
                    <TextField
                      variant="standard"
                      fullWidth
                      {...field}
                      value={field.value || ''}
                      onChange={(e) => field.onChange(formatIndianNumber(e.target.value))}
                      placeholder="Ex. 5,000"
                      className="custom-textfield"
                    />
                    {formState.touchedFields[field.name] && fieldState.error && (
                      <span className="error">{fieldState.error.message}</span>
                    )}
                  </div>
                )}
              />
            </Grid>

            {/* Balance in Hand */}
            <Grid item size={{ xs: 12, sm: 10, md: 5 }}>
              <Controller
                name="balanceInHand"
                control={control}
                render={({ field }) => (
                  <div className="form-group">
                    <label>Balance in Hand</label>
                    <TextField
                      variant="standard"
                      disabled
                      fullWidth
                      {...field}
                      className="custom-textfield"
                    />
                  </div>
                )}
              />
            </Grid>
          </Grid>
        ) : (
          <Grid container spacing={2} direction="column" sx={{ marginTop: '40px' }}>
            {/* Employer Name */}
            <Grid item size={{ xs: 12, sm: 10, md: 5 }}>
              <Controller
                name="firmName"
                control={control}
                rules={{
                  required: 'Firm Name is required',
                  validate: (value) => {
                    const err = handleVAPT({ target: { value } }, '', '', 'ALPHABET');
                    return err === undefined || err === true ? true : err;
                  }
                }}
                render={({ field, fieldState }) => (
                  <div className="form-group">
                    <label>Firm Name</label>
                    <TextField
                      variant="standard"
                      fullWidth
                      {...field}
                      placeholder="Enter Firm Name"
                      className="custom-textfield"
                    />
                    {formState.touchedFields[field.name] && fieldState.error && (
                      <span className="error">{fieldState.error.message}</span>
                    )}
                  </div>
                )}
              />
            </Grid>

            {/* Designation */}
            <Grid item size={{ xs: 12, sm: 10, md: 5 }}>
              <Controller
                name="gstNo"
                control={control}
                rules={{
                  required: 'GST Number is required',
                  validate: (value) => {
                    if (!value) return true;
                    const err = handleVAPT({ target: { value } }, '', '', 'ALPHABET');
                    return err === undefined || err === true ? true : err;
                  }
                }}
                render={({ field, fieldState }) => (
                  <div className="form-group">
                    <label>GST Number</label>
                    <TextField
                      variant="standard"
                      fullWidth
                      {...field}
                      placeholder="Enter GST Number"
                      className="custom-textfield"
                    />
                    {formState.touchedFields[field.name] && fieldState.error && (
                      <span className="error">{fieldState.error.message}</span>
                    )}
                  </div>
                )}
              />
            </Grid>

            {/* Gross Monthly Income */}
            <Grid item size={{ xs: 12, sm: 10, md: 5 }}>
              <Controller
                name="grossIncome"
                control={control}
                rules={{
                  required: 'Gross Income is required',
                  validate: (value) => {
                    if (!value) return true;
                    const err = handleVAPT(
                      { target: { value } },
                      'GROSS_INCOME',
                      '',
                      'AMOUNT_FIELD'
                    );
                    return err === undefined || err === true ? true : err;
                  }
                }}
                render={({ field, fieldState }) => (
                  <div className="form-group">
                    <label>Gross Monthly Income</label>
                    <TextField
                      variant="standard"
                      fullWidth
                      {...field}
                      value={field.value || ''}
                      onChange={(e) => field.onChange(formatIndianNumber(e.target.value))}
                      placeholder="Enter Gross Monthly Income"
                      className="custom-textfield"
                    />
                    {formState.touchedFields[field.name] && fieldState.error && (
                      <span className="error">{fieldState.error.message}</span>
                    )}
                  </div>
                )}
              />
            </Grid>

            {/* Bonus, Overtime */}
            <Grid item size={{ xs: 12, sm: 10, md: 5 }}>
              <Controller
                name="taxableIncome"
                control={control}
                rules={{
                  validate: (value) => {
                    if (!value) return true;
                    const err = handleVAPT({ target: { value } }, '', '', 'AMOUNT_FIELD');
                    return err || true;
                  }
                }}
                render={({ field, fieldState }) => (
                  <div className="form-group">
                    <label>Total Taxable Income (Last FY)</label>
                    <TextField
                      variant="standard"
                      fullWidth
                      {...field}
                      value={field.value || ''}
                      onChange={(e) => field.onChange(formatIndianNumber(e.target.value))}
                      placeholder="Ex. 5,000"
                      className="custom-textfield"
                    />
                    {formState.touchedFields[field.name] && fieldState.error && (
                      <span className="error">{fieldState.error.message}</span>
                    )}
                  </div>
                )}
              />
            </Grid>
          </Grid>
        )}
      </div>
    </LoaderWrapper>
  );
});

export default IncomeDetailsForm;
