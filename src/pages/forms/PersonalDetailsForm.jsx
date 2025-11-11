import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useState } from 'react';
import {
  Grid,
  FormControlLabel,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
  Checkbox,
  Radio,
  RadioGroup,
  Button,
  Box,
  Typography,
  Tooltip,
  IconButton,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
  Alert,
  CircularProgress
} from '@mui/material';
import { useFormContext, Controller, useWatch } from 'react-hook-form';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import CloseIcon from '@mui/icons-material/Close';
import CheckOutlinedIcon from '@mui/icons-material/CheckOutlined';
import '../../styles/components/formAndButtons.css';
import handleVAPT from '../../utils/globalValidation.js';
import LoaderWrapper from '../../components/LoaderWrapper';
import { validateFormFields } from '../../utils/CommonFunctions.js';
import { fireApi } from '../../utils/FireApi.js';
import { IncomeDetailsApi } from '../../utils/Api.js';
import { toasterControl } from '../../components/ToasterControl.js';

// export default function PersonalDetailsForm({ addressDetails }) {
const PersonalDetailsForm = forwardRef(({ addressDetails, setStep, handleIncomeUpdate }, ref) => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [customAddress, setCustomAddress] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);
  const [editingForm, setEditingForm] = useState(null);
  const [validationErrors, setValidationErrors] = useState({});
  const [snackbar, setSnackbar] = useState({
    // Snackbar state
    open: false,
    message: '',
    severity: 'success'
  });
  // Use unique IDs for better tracking
  const [addresses, setAddresses] = useState([
    {
      id: 'addr_1',
      address: '1405 Glendale CHSL Off M G Road Hariniwas Circle Near Majiwada Thane 400604',
      address2: '',
      source: 'Aadhar Card',
      city: 'Thane',
      state: 'Maharashtra',
      pincode: '400604'
    },
    {
      id: 'addr_2',
      address: '306 GlenEagle Towers Off M G Road Hariniwas Circle Near Majiwada Thane 400604',
      address2: '',
      source: 'Pan Card',
      city: 'Thane',
      state: 'Maharashtra',
      pincode: '400604'
    },
    {
      id: 'addr_3',
      address: '1800 CrossRoad Heights Off M G Road Hariniwas Circle Near Majiwada Thane 400604',
      address2: '',
      source: 'Passport',
      city: 'Thane',
      state: 'Maharashtra',
      pincode: '400604'
    }
  ]);

  const { control, watch, formState, setValue, setError } = useFormContext();

  useEffect(() => {
    if (addressDetails && Object.keys(addressDetails).length > 0) {
      setValue('houseOwnership', addressDetails?.houseOwnership || '');
      setValue('presentAddress', addressDetails?.presentAddress || '');
      setValue('gender', addressDetails?.gender || '');
      setValue(
        'sameAsPermanent',
        addressDetails?.presentAddressDifferentFromPermanentAddress || false
      );
      setValue('pincode', addressDetails?.custAddress?.pincode || '');
      setValue('state', addressDetails?.custAddress?.state || '');
      setValue('city', addressDetails?.custAddress?.city || '');
      setValue('address2', addressDetails?.custAddress?.addressLine2 || '');
      setValue('address1', addressDetails?.custAddress?.addressLine1 || '');
      setValue('presentAddress', 'Aadhar Card');

      // ✅ Prepare structured address data
      const AadharData = addressDetails?.aadhaarAddress
        ? [
          {
            address: addressDetails.aadhaarAddress.addressLine1,
            address2: addressDetails.aadhaarAddress.addressLine2,
            source: 'Aadhar Card',
            city: addressDetails.aadhaarAddress.city,
            state: addressDetails.aadhaarAddress.state,
            pincode: addressDetails.aadhaarAddress.pincode,
            country: addressDetails.aadhaarAddress.country
          }
        ]
        : [];

      const PanData = addressDetails?.panAddress
        ? [
          {
            address: addressDetails.panAddress.addressLine1,
            address2: addressDetails.panAddress.addressLine2,
            source: 'Pan Card',
            city: addressDetails.panAddress.city,
            state: addressDetails.panAddress.state,
            pincode: addressDetails.panAddress.pincode,
            country: addressDetails.panAddress.country
          }
        ]
        : [];

      const PassportData = addressDetails?.passportAddress
        ? [
          {
            address: addressDetails.passportAddress.addressLine1,
            address2: addressDetails.passportAddress.addressLine2,
            source: 'Passport',
            city: addressDetails.passportAddress.city,
            state: addressDetails.passportAddress.state,
            pincode: addressDetails.passportAddress.pincode,
            country: addressDetails.passportAddress.country
          }
        ]
        : [];

      // const CombinedAddressData = [...AadharData, ...PanData, ...PassportData];
      const CombinedAddressData = [...AadharData, ...PanData, ...PassportData].filter(
        (item) => item?.address?.trim() && item?.address2?.trim() && item?.city?.trim()
      );
      setCustomAddress(CombinedAddressData);
    }
  }, [addressDetails]);

  const customer_id = sessionStorage.getItem('customerId');
  const fullName = useWatch({ control, name: 'fullName' });
  const presentAddress = useWatch({ control, name: 'presentAddress' });

  // Sync fullName to sessionStorage
  useEffect(() => {
    if (fullName) {
      sessionStorage.setItem('fullName', fullName);
    }
  }, [fullName]);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  // Start editing
  const handleEditClick = (index) => {
    if (editingIndex !== null) {
      // Already editing another card
      setSnackbar({
        open: true,
        message: 'Please save or cancel the current edit first',
        severity: 'warning'
      });
      return;
    }

    setEditingIndex(index);
    setEditingForm({ ...customAddress[index] });
    setValidationErrors({});
    setOpenDialog(true);
  };

  // Cancel editing
  const handleCancelEdit = () => {
    setEditingIndex(null);
    setEditingForm(null);
    setValidationErrors({});
    setOpenDialog(false);
  };

  // Validate edit form

  // const validateEditForm = (form) => {
  //   const errors = {};

  //   if (!form.address || form.address.trim() === '') {
  //     errors.address = 'Address is required';
  //   } else {
  //     const addressError = handleVAPT(
  //       { target: { value: form.address } },
  //       'ADDRESS1',
  //       '',
  //       'TEXT_AREA'
  //     );
  //     if (addressError) errors.address = addressError;
  //   }

  //   if (form.address2) {
  //     const address2Error = handleVAPT(
  //       { target: { value: form.address2 } },
  //       'ADDRESS2',
  //       '',
  //       'TEXT_AREA'
  //     );
  //     if (address2Error) errors.address2 = address2Error;
  //   }

  //   if (!form.city || form.city.trim() === '') {
  //     errors.city = 'City is required';
  //   } else {
  //     const cityError = handleVAPT(
  //       { target: { value: form.city } },
  //       'CITY',
  //       '',
  //       'ALPHABET'
  //     );
  //     if (cityError) errors.city = cityError;
  //   }

  //   if (!form.state || form.state.trim() === '') {
  //     errors.state = 'State is required';
  //   } else {
  //     const stateError = handleVAPT(
  //       { target: { value: form.state } },
  //       'STATE',
  //       '',
  //       'ALPHABET'
  //     );
  //     if (stateError) errors.state = stateError;
  //   }

  //   if (!form.pincode || form.pincode.trim() === '') {
  //     errors.pincode = 'Pincode is required';
  //   } else {
  //     const pincodeError = handleVAPT(
  //       { target: { value: form.pincode } },
  //       'PINCODE',
  //       '',
  //       'PINCODE'
  //     );
  //     if (pincodeError) errors.pincode = pincodeError;
  //   }

  //   return errors;
  // };

  // Save edited address
  const handleSave = async (index) => {
    if (!editingForm) return;

    // Validate
    // const errors = validateEditForm(editingForm);
    // if (Object.keys(errors).length > 0) {
    //   setValidationErrors(errors);
    //   setSnackbar({
    //     open: true,
    //     message: 'Please fix validation errors',
    //     severity: 'error'
    //   });
    //   return;
    // }

    setSaving(true);

    try {
      const previousAddress = customAddress[index];
      const updated = { ...previousAddress, ...editingForm };

      // Update local state
      setCustomAddress((prev) => prev?.map((a, i) => (i === index ? updated : a)));

      // If this address was selected, update form value to new ID
      if (presentAddress === previousAddress.id) {
        setValue('presentAddress', updated.id, { shouldValidate: true });
      }

      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 500));
      // In real app: await api.saveAddress(updated);

      setSnackbar({
        open: true,
        message: 'Address updated successfully!',
        severity: 'success'
      });

      handleCancelEdit();
    } catch (error) {
      console.error(error);

      setSnackbar({
        open: true,
        message: 'Failed to save address. Please try again.',
        severity: 'error'
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSnackbarClose = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  // Handle keyboard shortcuts in dialog
  const handleDialogKeyDown = (e) => {
    if (e.key === 'Escape') {
      handleCancelEdit();
    }
  };

  // save address details
  const saveForIncomeDetails = useCallback(async () => {
    const appId = JSON.parse(localStorage.getItem('mobileRes'));

    const isValid = validateFormFields(
      [
        { name: 'gender', label: 'Gender' },
        { name: 'houseOwnership', label: 'House Ownership' }
      ],
      watch,
      setError
    );

    if (!isValid) return;

    const address1 = watch('address1');
    const address2 = watch('address2');
    const city = watch('city');
    const state = watch('state');
    const pincode = watch('pincode');
    const PresentAddress = watch('presentAddress');
    const SameAsPermanent = watch('sameAsPermanent');

    // const mySelectedAddress = customAddress.find((addr) => addr?.source === PresentAddress) || {};

    // Create object using these watched values
    const addressObject = {
      addressLine1: address1 || '',
      addressLine2: address2 || '',
      city: city || '',
      state: state || '',
      pincode: pincode || ''
    };

    const finalData = {
      applicationId: appId?.applicationId,
      applicationId: 'LN2410258053',
      name: addressDetails?.name || '',
      gender: watch('gender') || '',
      customerId: addressDetails?.customerId || '',
      customerId: 'f9294606-a8fc-42f6-9a6c-077ba03e76a2',
      presentAddressIsDiff: SameAsPermanent,
      aadhaarAddress: null,
      panAddress: null,
      custAddress: addressObject || null,

      houseOwnership: watch('houseOwnership') || '',
      primaryAddressSource: PresentAddress || ''
    };

    setLoading(true);
    const res = await fireApi({
      endpoint: IncomeDetailsApi?.fetchIncomeDetails,
      payload: finalData
    });
    setLoading(false);

    if (res?.success) {
      const rawData = res?.data?.data || res?.data || {};
      handleIncomeUpdate(rawData);
      toasterControl.success(res?.message || 'Saved successfully!');
      setStep((prev) => prev + 1);
    } else {
      toasterControl.error(res?.message);
    }
  }, [watch, addressDetails, customAddress]);

  useImperativeHandle(ref, () => ({
    callIncomeFunction: saveForIncomeDetails
  }));

  return (
    <LoaderWrapper loading={loading}>
      <div className="form-container more-about-you">
        <div className="section-title">More About You</div>

        <Grid container spacing={2} direction="column">
          {/* Full Name */}
          <Box
            className="account-section"
            sx={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}
          >
            <Typography
              variant="h3"
              className="account-question"
              sx={{ marginBottom: '0 !important' }}
            >
              {/* {sessionStorage.getItem('fullName') || ''} */}
              {addressDetails?.name || ''}
            </Typography>
            {addressDetails?.customerId && (
              <Typography variant="body1">
                Customer No: {addressDetails?.customerId || ''} | Wagle Estate Branch
              </Typography>
            )}
          </Box>

          {/* Gender */}
          <Grid item size={{ xs: 12, sm: 10, md: 5 }}>
            <Controller
              name="gender"
              control={control}
              rules={{ required: 'Gender is required' }}
              render={({ field, fieldState }) => (
                <div className="form-group plain-input-group">
                  <label>Gender</label>
                  <select {...field} className="plain-select">
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="other">Other</option>
                  </select>
                  {/* {fieldState.error && formState.touchedFields[field.name] && (
                    <span className="error">{fieldState.error.message}</span>
                  )} */}
                  {formState?.errors && formState?.errors?.gender && (
                    <span className="error">{formState?.errors?.gender?.message}</span>
                  )}
                </div>
              )}
            />
          </Grid>

          {/* Present Address Selection */}
          <Grid container spacing={2} direction="column">
            <div className="form-group" style={{ marginBottom: '8px' }}>
              <label>Present Address</label>
            </div>
            <Grid item size={{ xs: 12, sm: 12, md: 12 }}>
              <Grid container spacing={2} sx={{ mt: 2 }} className="address-grid">
                {customAddress?.map((addrObj, idx) => (
                  <Grid key={idx} size={{ xs: 12, sm: 6, md: 4 }}>
                    <Controller
                      name="presentAddress"
                      control={control}
                      render={({ field }) => {
                        // Give each address a unique id
                        const addressId = addrObj?.source || `addr-${idx}`;
                        const isSelected = field.value === addressId;

                        return (
                          <Box
                            className={`address-card ${isSelected ? 'selected' : ''}`}
                            onClick={() => {
                              if (editingIndex === null) {
                                // toggle select/unselect
                                field.onChange(isSelected ? null : addressId);
                              }
                            }}
                            sx={{
                              opacity: editingIndex !== null && editingIndex !== idx ? 0.5 : 1,
                              pointerEvents:
                                editingIndex !== null && editingIndex !== idx ? 'none' : 'auto',
                              transition: 'all 0.3s ease'
                            }}
                          >
                            {/* Edit Button */}
                            <IconButton
                              size="small"
                              className="address-edit-btn"
                              onClick={(e) => {
                                e.stopPropagation();
                                if (editingIndex === idx) handleCancelEdit();
                                else handleEditClick(idx);
                              }}
                              disabled={editingIndex !== null && editingIndex !== idx}
                            >
                              {editingIndex === idx ? (
                                <CloseIcon className="edit-icon" />
                              ) : (
                                <EditOutlinedIcon className="edit-icon" />
                              )}
                            </IconButton>

                            {/* Source */}
                            <Typography className="source-label">
                              Source: {addrObj?.source}
                            </Typography>

                            {/* Address Display */}
                            <Box
                              className="address-option"
                              sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}
                            >
                              <Checkbox
                                checked={isSelected}
                                onChange={(e) => {
                                  e.stopPropagation();
                                  field.onChange(isSelected ? null : addressId);
                                }}
                                disabled={editingIndex !== null}
                              />

                              <Typography className="address-text" sx={{ whiteSpace: 'pre-line' }}>
                                {addrObj?.address}
                                {addrObj?.address2 &&
                                  `, ${addrObj?.address2.replace(', null', '')}`}
                                {addrObj?.city && `, ${addrObj?.city}`}
                                {addrObj?.state && `, ${addrObj?.state}`}
                                {addrObj?.pincode && ` - ${addrObj?.pincode}`}
                              </Typography>
                            </Box>
                          </Box>
                        );
                      }}
                    />
                  </Grid>
                ))}
              </Grid>
              {/* Error Message */}
              {formState.touchedFields.presentAddress && formState.errors.presentAddress && (
                <Typography className="error-message">
                  {formState.errors.presentAddress.message}
                </Typography>
              )}
            </Grid>

            {/* Same as Permanent checkbox */}
            <Grid item size={{ xs: 12, sm: 12, md: 12 }}>
              <Controller
                name="sameAsPermanent"
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    control={<Checkbox {...field} checked={field.value || false} />}
                    label="My present address is different from my permanent address"
                  />
                )}
              />
            </Grid>

            {/* Conditional Permanent Address Inputs */}
            {watch('sameAsPermanent') && (
              <>
                <Grid item size={{ xs: 12, sm: 12, md: 12 }}>
                  <Grid container spacing={2} direction="column">
                    {/* Address 1 */}
                    <Grid item size={{ xs: 12, sm: 10, md: 5 }}>
                      <Controller
                        name="address1"
                        control={control}
                        rules={{
                          required: 'Address 1 is required',
                          validate: (value) => {
                            if (!value) return true;
                            const err = handleVAPT(
                              { target: { value } },
                              'ADDRESS1',
                              '',
                              'TEXT_AREA'
                            );
                            return err === '' ? true : err;
                          }
                        }}
                        render={({ field, fieldState }) => (
                          <div className="form-group">
                            <label>Address Line 1</label>
                            <TextField
                              variant="standard"
                              fullWidth
                              {...field}
                              placeholder="House No / Building / Street"
                              className="custom-textfield"
                            />
                            {formState.touchedFields[field.name] && fieldState.error && (
                              <span className="error">{fieldState.error.message}</span>
                            )}
                          </div>
                        )}
                      />
                    </Grid>

                    {/* Address 2 */}
                    <Grid item size={{ xs: 12, sm: 10, md: 5 }}>
                      <Controller
                        name="address2"
                        control={control}
                        rules={{
                          validate: (value) => {
                            if (!value) return true;
                            const err = handleVAPT(
                              { target: { value } },
                              'ADDRESS2',
                              '',
                              'TEXT_AREA'
                            );
                            return err || true;
                          }
                        }}
                        render={({ field, fieldState }) => (
                          <div className="form-group">
                            <label>Address Line 2 (Optional)</label>
                            <TextField
                              variant="standard"
                              fullWidth
                              {...field}
                              placeholder="Landmark / Area"
                              className="custom-textfield"
                            />
                            {formState.touchedFields[field.name] && fieldState.error && (
                              <span className="error">{fieldState.error.message}</span>
                            )}
                          </div>
                        )}
                      />
                    </Grid>

                    {/* City */}
                    <Grid item size={{ xs: 12, sm: 10, md: 5 }}>
                      <Controller
                        name="city"
                        control={control}
                        rules={{
                          required: 'City is required',
                          validate: (value) => {
                            if (!value) return true;
                            const err = handleVAPT({ target: { value } }, 'CITY', '', 'ALPHABET');
                            return err !== '' ? err : true;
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
                        name="state"
                        control={control}
                        rules={{
                          required: 'State is required',
                          validate: (value) => {
                            if (!value) return true;
                            const err = handleVAPT({ target: { value } }, 'STATE', '', 'ALPHABET');
                            return err !== '' ? err : true;
                          }
                        }}
                        render={({ field, fieldState }) => (
                          <div className="form-group">
                            <label>State</label>
                            <TextField
                              variant="standard"
                              fullWidth
                              {...field}
                              placeholder="Enter State"
                              className="custom-textfield"
                            />
                            {formState.touchedFields[field.name] && fieldState.error && (
                              <span className="error">{fieldState.error.message}</span>
                            )}
                          </div>
                        )}
                      />
                    </Grid>

                    {/* Pincode */}
                    <Grid item size={{ xs: 12, sm: 10, md: 5 }}>
                      <Controller
                        name="pincode"
                        control={control}
                        rules={{
                          required: 'Pincode is required',
                          validate: (value) => {
                            if (!value) return true;
                            const err = handleVAPT({ target: { value } }, 'PINCODE', '', 'PINCODE');
                            return err !== '' ? err : true;
                          }
                        }}
                        render={({ field, fieldState }) => (
                          <div className="form-group">
                            <label>Pincode</label>
                            <TextField
                              variant="standard"
                              fullWidth
                              {...field}
                              placeholder="Enter Pincode"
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
                </Grid>
              </>
            )}
          </Grid>

          {/* House Ownership */}
          <Grid item size={{ xs: 12, sm: 10, md: 12 }}>
            <div className="form-group">
              <label>House Ownership</label>
              <Controller
                name="houseOwnership"
                control={control}
                rules={{ required: 'Please select house ownership' }}
                render={({ field, fieldState }) => (
                  <>
                    <RadioGroup row {...field}>
                      <FormControlLabel value="ownedByMe" control={<Radio />} label="Owned by Me" />
                      <div className="family-owned-wrapper">
                        <FormControlLabel
                          value="familyOwned"
                          control={<Radio />}
                          label="Family Owned"
                        />
                        <Tooltip
                          title="Spouse, Children, Parents, Parent-in-laws, etc."
                          arrow
                          placement="top"
                          className="tooltip-wrapper"
                        >
                          <IconButton size="small" className="info-btn">
                            <InfoOutlinedIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </div>

                      <FormControlLabel
                        value="notOwned"
                        control={<Radio />}
                        label="Not Owned by me"
                      />
                    </RadioGroup>
                    {formState?.errors && formState?.errors?.houseOwnership && (
                      <Box style={{ marginTop: '-20px' }}>
                        <span className="error">{formState?.errors?.houseOwnership?.message}</span>
                      </Box>
                    )}
                  </>
                )}
              />
            </div>
          </Grid>
        </Grid>
      </div>

      {/* Edit Address Dialog */}
      <Dialog
        open={openDialog}
        onClose={handleCancelEdit}
        onKeyDown={handleDialogKeyDown}
        fullWidth
        maxWidth="sm"
        PaperProps={{
          sx: {
            borderRadius: '14px',
            overflow: 'hidden',
            boxShadow: '0 8px 20px rgba(0, 0, 0, 0.15)',
            animation: 'fadeIn 0.25s ease-in-out'
          }
        }}
        sx={{
          '@keyframes fadeIn': {
            from: { opacity: 0, transform: 'translateY(-10px)' },
            to: { opacity: 1, transform: 'translateY(0)' }
          }
        }}
      >
        {/* Header */}
        <Box
          sx={{
            backgroundColor: '#1976d2',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            px: 2.5,
            py: 1.5
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            Edit Address
          </Typography>
          <IconButton
            onClick={handleCancelEdit}
            size="small"
            sx={{ color: '#fff' }}
            disabled={saving}
          >
            <CloseIcon />
          </IconButton>
        </Box>

        {/* Content */}
        <DialogContent
          sx={{
            backgroundColor: '#f8fafc',
            py: 3,
            '& .MuiGrid-container': {
              display: 'flex !important',
              flexDirection: 'column !important',
              gap: '16px !important'
            },
            '& .MuiFormControl-root': {
              width: '100% !important'
            }
          }}
        >
          {editingForm && (
            <AddressEditForm
              value={editingForm}
              errors={validationErrors}
              onChange={(fieldName, val) =>
                setEditingForm((prev) => ({ ...prev, [fieldName]: val }))
              }
              disabled={saving}
            />
          )}
        </DialogContent>

        {/* Actions */}
        <DialogActions
          sx={{
            backgroundColor: '#f1f5f9',
            py: 2,
            px: 3,
            display: 'flex',
            justifyContent: 'flex-end',
            gap: 1.5
          }}
        >
          <Button
            onClick={handleCancelEdit}
            variant="outlined"
            disabled={saving}
            sx={{
              color: '#444',
              borderColor: '#ccc',
              textTransform: 'none',
              fontWeight: 500,
              '&:hover': { borderColor: '#999' }
            }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={() => handleSave(editingIndex)}
            disabled={saving}
            startIcon={saving ? <CircularProgress size={16} color="inherit" /> : null}
            sx={{
              backgroundColor: '#1976d2',
              textTransform: 'none',
              fontWeight: 500,
              '&:hover': { backgroundColor: '#1259a8' }
            }}
          >
            {saving ? 'Saving...' : 'Save'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert
          onClose={handleSnackbarClose}
          severity={snackbar.severity}
          sx={{
            width: '100%',
            '&.MuiAlert-filledSuccess': {
              backgroundColor: '#4caf50' // Success -
            },
            '&.MuiAlert-filledError': {
              backgroundColor: '#f44336' // Error - Red
            },
            '&.MuiAlert-filledWarning': {
              backgroundColor: '#ff9800' // Warning - Orange
            },
            '&.MuiAlert-filledInfo': {
              backgroundColor: '#2196f3' // Info - Blue
            }
          }}
          variant="filled"
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </LoaderWrapper>
  );
});

export default PersonalDetailsForm;

// Address Edit Form Component
function AddressEditForm({ value, errors = {}, onChange, disabled = false }) {
  if (!value) return null;

  return (
    <Box component="form" sx={{ mt: 1 }}>
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <TextField
            label="Address Line 1"
            variant="standard"
            fullWidth
            required
            className="custom-textfield"
            value={value.address || ''}
            onChange={(e) => onChange('address', e.target.value)}
            error={!!errors.address}
            helperText={errors.address}
            disabled={disabled}
          />
        </Grid>

        <Grid item xs={12}>
          <TextField
            label="Address Line 2 (Optional)"
            variant="standard"
            fullWidth
            className="custom-textfield"
            value={value.address2 || ''}
            onChange={(e) => onChange('address2', e.target.value)}
            error={!!errors.address2}
            helperText={errors.address2}
            disabled={disabled}
          />
        </Grid>

        <Grid item xs={12}>
          <TextField
            label="City"
            variant="standard"
            fullWidth
            required
            className="custom-textfield"
            value={value.city || ''}
            onChange={(e) => onChange('city', e.target.value)}
            error={!!errors.city}
            helperText={errors.city}
            disabled={disabled}
          />
        </Grid>

        <Grid item xs={12}>
          <TextField
            label="State"
            variant="standard"
            fullWidth
            required
            className="custom-textfield"
            value={value.state || ''}
            onChange={(e) => onChange('state', e.target.value)}
            error={!!errors.state}
            helperText={errors.state}
            disabled={disabled}
          />
        </Grid>

        <Grid item xs={12}>
          <TextField
            label="Pincode"
            variant="standard"
            fullWidth
            required
            className="custom-textfield"
            value={value.pincode || ''}
            onChange={(e) => onChange('pincode', e.target.value)}
            error={!!errors.pincode}
            helperText={errors.pincode}
            disabled={disabled}
            inputProps={{ maxLength: 6 }}
          />
        </Grid>
      </Grid>
    </Box>
  );
}
