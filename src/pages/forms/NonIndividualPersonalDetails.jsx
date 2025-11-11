import React, { useEffect, useState } from 'react';
import { Grid, TextField, MenuItem } from '@mui/material';
import { useFormContext, Controller } from 'react-hook-form';
import handleVAPT from '../../utils/globalValidation.js';
import '../../styles/components/formAndButtons.css';
import LoaderWrapper from '../../components/LoaderWrapper';

const statesOfIndia = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal'
];

export default function NonIndividualPersonalDetails() {
  const { control, formState } = useFormContext();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <LoaderWrapper loading={loading}>
      <div className="form-container">
        <div className="section-title">Company Details</div>

        <Grid container spacing={2} direction="column" sx={{ marginTop: '40px' }}>
          {/* Company Name */}
          <Grid item size={{ xs: 12, sm: 10, md: 5 }}>
            <Controller
              name="companyName"
              control={control}
              rules={{
                required: 'Company Name is required',
                validate: (value) => {
                  if (!value) return true;
                  const err = handleVAPT({ target: { value } }, 'COMPANY_NAME', '', 'TEXT_FIELD');
                  return err === '' || err === undefined ? true : err;
                }
              }}
              render={({ field, fieldState }) => (
                <div className="form-group">
                  <label>Company Name</label>
                  <TextField
                    variant="standard"
                    fullWidth
                    {...field}
                    placeholder="Enter Company Name"
                    className="custom-textfield"
                  />
                  {formState.touchedFields[field.name] && fieldState.error && (
                    <span className="error">{fieldState.error.message}</span>
                  )}
                </div>
              )}
            />
          </Grid>

          {/* Company Address */}
          <Grid item size={{ xs: 12, sm: 10, md: 5 }}>
            <Controller
              name="companyAddress"
              control={control}
              rules={{
                required: 'Company Address is required',
                validate: (value) => {
                  if (!value) return true;
                  const err = handleVAPT({ target: { value } }, 'ADDRESS1', '', 'TEXT_AREA');
                  return err === '' || err === undefined ? true : err;
                }
              }}
              render={({ field, fieldState }) => (
                <div className="form-group">
                  <label>Company Address</label>
                  <TextField
                    variant="standard"
                    fullWidth
                    // multiline
                    // rows={3}
                    {...field}
                    placeholder="Complete address"
                    className="custom-textfield"
                  />
                  {formState.touchedFields[field.name] && fieldState.error && (
                    <span className="error">{fieldState.error.message}</span>
                  )}
                </div>
              )}
            />
          </Grid>

          <Grid item size={{ xs: 12, sm: 10, md: 5 }}>
            <Controller
              name="companyCity"
              control={control}
              rules={{
                required: 'City is required',
                validate: (value) => {
                  if (!value) return true;
                  const err = handleVAPT({ target: { value } }, 'CITY', '', 'ALPHABET');
                  return err === '' || err === undefined ? true : err;
                }
              }}
              render={({ field, fieldState }) => (
                <div className="form-group">
                  <label>City</label>
                  <TextField
                    variant="standard"
                    fullWidth
                    {...field}
                    placeholder="Enter City"
                    className="custom-textfield"
                  />
                  {formState.touchedFields[field.name] && fieldState.error && (
                    <span className="error">{fieldState.error.message}</span>
                  )}
                </div>
              )}
            />
          </Grid>

          {/* State */}
          <Grid item size={{ xs: 12, sm: 10, md: 5 }}>
            <Controller
              name="companyState"
              control={control}
              rules={{ required: 'State is required' }}
              render={({ field, fieldState }) => (
                <div className="form-group">
                  <label>State</label>
                  <TextField
                    select
                    variant="standard"
                    fullWidth
                    {...field}
                    className="custom-textfield"
                  >
                    <MenuItem value="">Select State</MenuItem>
                    {statesOfIndia.map((state) => (
                      <MenuItem key={state} value={state}>
                        {state}
                      </MenuItem>
                    ))}
                  </TextField>
                  {formState.touchedFields[field.name] && fieldState.error && (
                    <span className="error">{fieldState.error.message}</span>
                  )}
                </div>
              )}
            />
          </Grid>

          {/* PIN Code */}
          <Grid item size={{ xs: 12, sm: 10, md: 5 }}>
            <Controller
              name="companyPincode"
              control={control}
              rules={{
                required: 'PIN Code is required',
                validate: (value) => {
                  if (!value) return true;
                  const err = handleVAPT({ target: { value } }, 'PINCODE', '', 'PINCODE');
                  return err === '' || err === undefined ? true : err;
                }
              }}
              render={({ field, fieldState }) => (
                <div className="form-group">
                  <label>PIN Code</label>
                  <TextField
                    variant="standard"
                    fullWidth
                    {...field}
                    placeholder="6-digit PIN"
                    className="custom-textfield"
                    inputProps={{ maxLength: 6 }}
                  />
                  {formState.touchedFields[field.name] && fieldState.error && (
                    <span className="error">{fieldState.error.message}</span>
                  )}
                </div>
              )}
            />
          </Grid>

          {/* GST Number */}
          {/* <Grid item size={{ xs: 12, sm: 10, md: 5 }}>
            <Controller
              name="gstNumber"
              control={control}
              rules={{
                required: 'GST Number is required',
                validate: (value) => {
                  if (!value) return true;
                  const err = handleVAPT({ target: { value } }, 'GST_NUMBER', '', 'TEXT_FIELD');
                  return err === '' || err === undefined ? true : err;
                }
              }}
              render={({ field, fieldState }) => (
                <div className="form-group">
                  <label>GST Number</label>
                  <TextField
                    variant="standard"
                    fullWidth
                    {...field}
                    placeholder="22AAAAA0000A1Z5"
                    className="custom-textfield"
                  />
                  {formState.touchedFields[field.name] && fieldState.error && (
                    <span className="error">{fieldState.error.message}</span>
                  )}
                </div>
              )}
            />
          </Grid> */}

          {/* Bureau Score */}
          <Grid item size={{ xs: 12, sm: 10, md: 5 }}>
            <Controller
              name="bureauScore"
              control={control}
              rules={{
                validate: (value) => {
                  if (!value) return true;
                  if (!/^\d+$/.test(value)) return 'Bureau Score must be numeric';
                  const score = parseInt(value);
                  if (score < 300 || score > 900) return 'Bureau Score must be between 300 and 900';
                  return true;
                }
              }}
              render={({ field, fieldState }) => (
                <div className="form-group">
                  <label>Bureau Score (Optional)</label>
                  <TextField
                    variant="standard"
                    fullWidth
                    {...field}
                    placeholder="Enter Bureau Score"
                    className="custom-textfield"
                  />
                  {formState.touchedFields[field.name] && fieldState.error && (
                    <span className="error">{fieldState.error.message}</span>
                  )}
                </div>
              )}
            />
          </Grid>

          {/* PAN Number */}
          <Grid item size={{ xs: 12, sm: 10, md: 5 }}>
            <Controller
              name="companyPanNumber"
              control={control}
              rules={{
                required: 'PAN Number is required',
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
                  <label>PAN Number</label>
                  <TextField
                    variant="standard"
                    fullWidth
                    {...field}
                    placeholder="ABCDE1234F"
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

          {/* CIN/LLP Number */}
          <Grid item size={{ xs: 12, sm: 10, md: 5 }}>
            <Controller
              name="cinLlpNumber"
              control={control}
              rules={{
                validate: (value) => {
                  if (!value) return true;
                  const err = handleVAPT({ target: { value } }, 'CIN_LLP_NUMBER', '', 'TEXT_FIELD');
                  return err === '' || err === undefined ? true : err;
                }
              }}
              render={({ field, fieldState }) => (
                <div className="form-group">
                  <label>CIN/LLP Number (Optional)</label>
                  <TextField
                    variant="standard"
                    fullWidth
                    {...field}
                    placeholder="Enter CIN or LLP number"
                    className="custom-textfield"
                  />
                  {formState.touchedFields[field.name] && fieldState.error && (
                    <span className="error">{fieldState.error.message}</span>
                  )}
                </div>
              )}
            />
          </Grid>

          {/* List of Directors/Partners */}
          <Grid item size={{ xs: 12, sm: 10, md: 5 }}>
            <Controller
              name="directorsPartners"
              control={control}
              rules={{
                required: 'List of Directors/Partners is required',
                validate: (value) => {
                  if (!value) return true;
                  const err = handleVAPT(
                    { target: { value } },
                    'DIRECTORS_PARTNERS',
                    '',
                    'TEXT_AREA'
                  );
                  return err === '' || err === undefined ? true : err;
                }
              }}
              render={({ field, fieldState }) => (
                <div className="form-group">
                  <label>List of Directors/Partners</label>
                  <TextField
                    variant="standard"
                    fullWidth
                    multiline
                    rows={3}
                    {...field}
                    placeholder="Enter names of all directors/partners"
                    className="custom-textfield"
                  />
                  {formState.touchedFields[field.name] && fieldState.error && (
                    <span className="error">{fieldState.error.message}</span>
                  )}
                </div>
              )}
            />
          </Grid>

          {/* Existing Customer */}
          <Grid item size={{ xs: 12, sm: 10, md: 5 }}>
            <Controller
              name="existingCustomer"
              control={control}
              rules={{ required: 'Please select if existing customer' }}
              render={({ field, fieldState }) => (
                <div className="form-group">
                  <label>Existing Customer</label>
                  <TextField
                    select
                    variant="standard"
                    fullWidth
                    {...field}
                    className="custom-textfield"
                  >
                    <MenuItem value="">Select</MenuItem>
                    <MenuItem value="yes">Yes</MenuItem>
                    <MenuItem value="no">No</MenuItem>
                  </TextField>
                  {formState.touchedFields[field.name] && fieldState.error && (
                    <span className="error">{fieldState.error.message}</span>
                  )}
                </div>
              )}
            />
          </Grid>

          {/* CIF Number */}
          <Grid item size={{ xs: 12, sm: 10, md: 5 }}>
            <Controller
              name="cifNumber"
              control={control}
              rules={{
                validate: (value) => {
                  if (!value) return true;
                  if (!/^\d+$/.test(value)) return 'CIF Number must be numeric';
                  return true;
                }
              }}
              render={({ field, fieldState }) => (
                <div className="form-group">
                  <label>CIF Number (Optional)</label>
                  <TextField
                    variant="standard"
                    fullWidth
                    {...field}
                    placeholder="Select existing customer first"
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
      </div>
    </LoaderWrapper>
  );
}
