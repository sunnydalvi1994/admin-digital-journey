import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import PageWrapper from '../components/PageWrapper';
import '../styles/pages/home.css';
import '../styles/global.css';
import '../styles/components/formAndButtons.css';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Box, Button, TextField } from '@mui/material';
import ButtonGroup from '../components/ButtonGroup';
import { useNavigate } from 'react-router-dom';
import { Controller, useForm } from 'react-hook-form';
import handleVAPT from '../utils/globalValidation';

// ==== IMPORT STATIC DATA ====
// import {
//   loans as staticLoans,
//   loanSubtypes as staticLoanSubtypes,
//   consumerCategories as staticConsumerCategories,
//   employmentTypes as staticEmploymentTypes
// } from '../data/staticData';
import { toast } from 'react-toastify';
import { fireApi } from '../utils/FireApi';
import { homePage } from '../utils/Api';
import LoaderWrapper from '../components/LoaderWrapper';
// import { toasterControl } from '../components/ToasterControl';
import { removeSpaceInString } from '../utils/CommonFunctions';

export default function HomePage() {
  const [loanTypeId, setLoanTypeId] = useState({}); // Home loan
  const [loanSubTypeId, setLoanSubTypeId] = useState({}); // Home loan
  const [empTypeId, setEmpTypeId] = useState({}); // Home loan
  const [empSubTypeId, setEmpSubTypeId] = useState({}); // Home loan
  const [loading, setLoading] = useState(true);
  const [loanEmpData, setLoanEmpData] = useState({}); // category res data

  const { watch, control, formState, trigger } = useForm({
    defaultValues: { loanAmount: '' },
    mode: 'onChange' // ✅ validate on change
  });

  const subLoanTypeList = useMemo(
    () => loanEmpData?.loanData?.filter((item) => item?.parentLoanId === loanTypeId?.value),
    [loanTypeId, loanEmpData]
  );

  const subEmpTypeList = useMemo(
    () =>
      loanEmpData?.employmentData?.filter(
        (item) => item?.employmentCategoryId === empTypeId?.value
      ),
    [empTypeId, loanEmpData]
  );

  // loan sub type
  useEffect(() => {
    if (subLoanTypeList) {
      setLoanSubTypeId({
        value: subLoanTypeList?.[0]?.loanSubTypes?.[0]?.value,
        label: subLoanTypeList?.[0]?.loanSubTypes?.[0]?.label
      });
    }
  }, [subLoanTypeList]);

  // emp sub type
  useEffect(() => {
    if (subEmpTypeList) {
      setEmpSubTypeId({
        value: subEmpTypeList?.[0]?.empSubTypes?.[0]?.value,
        label: subEmpTypeList?.[0]?.empSubTypes?.[0]?.label
      });
    }
  }, [subEmpTypeList]);

  const iconMap = {
    HOME_LOAN: 'home',
    PERSONAL_LOAN: 'personal',
    VEHICLE_LOAN: 'vehicle',
    EDUCATION_LOAN: 'education',
    INDIVIDUAL: 'individual',
    NON_INDIVIDUAL: 'non-individual',
    FOUR_WHEELER_LOAN: '4wheeler',
    TWO_WHEELER_LOAN: '2wheeler',
    BUSINESS: 'business',
    PROFESSIONAL: 'professional',
    SALARIED: 'salaried'
  };
  const navigate = useNavigate();

  const handleProceed = async () => {
    const isValid = await trigger('loanAmount'); // Validate only loanAmount field

    if (!isValid) {
      return; // Stop if validation fails
    }

    let path = '/apply';
    path += `/${removeSpaceInString(loanTypeId?.label)}`;
    path += `/${removeSpaceInString(loanSubTypeId?.label)}`;

    toast.success('Saved Successful!', { position: 'bottom-right' });

    const state = {
      loanTypeId: loanTypeId?.value,
      loanSubTypeId: loanSubTypeId?.value,
      empTypeId: empTypeId?.value,
      empSubTypeId: empSubTypeId?.value,
      requestAmount: Number((watch('loanAmount') || '0').replace(/,/g, ''))
    };
    navigate(path, {
      state: state
    });
  };

  const handleAmount = (field) => (e) => {
    const raw = e.target.value.replace(/,/g, '');
    const formatted = formatIndianNumber(raw);
    field.onChange(formatted);
  };

  const formatIndianNumber = (num = '') => {
    const x = num.replace(/\D/g, '');
    return x.length > 3
      ? x.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + x.slice(-3)
      : x;
  };

  const getCategoriesApi = useCallback(async () => {
    const finalData = { companyId: 44 };
    setLoading(true);
    const res = await fireApi({
      endpoint: homePage?.loanEmpCategories,
      payload: finalData
    });
    setLoading(false);
    if (res?.success) {
      const rawData = res?.data?.data || res?.data || {};

      // 🟢 Map loanData with icons and proper subtypes
      const loanDataWithIcons = (rawData?.loanData || []).map((loan) => ({
        ...loan,
        value: loan?.parentLoanId,
        label: loan?.parentLoanName,
        icon: iconMap[loan?.loanCode],
        // fix: use loanSubTypes, not empSubTypes
        loanSubTypes: (loan?.loanSubTypes || []).map((sub) => ({
          ...sub,
          value: sub?.loanId,
          label: sub?.loanName,
          icon: iconMap[sub?.loanCode]
        }))
      }));
      setLoanTypeId({ value: loanDataWithIcons?.[0]?.value, label: loanDataWithIcons?.[0]?.label });

      // 🟣 Map employmentData with icons and nested loanSubTypes
      const empDataWithIcons = (rawData?.employmentData || []).map((emp) => ({
        ...emp,
        value: emp?.employmentCategoryId,
        label: emp?.employmentCategoryName,
        icon: iconMap[emp?.employmentCategoryCode],
        empSubTypes: (emp?.empSubTypes || []).map((sub) => ({
          ...sub,
          value: sub?.employmentSubcategoryId,
          label: sub?.employmentSubcategoryName,
          icon: iconMap[sub?.loanCode]
        }))
      }));
      setEmpTypeId({ value: empDataWithIcons?.[0]?.value, label: empDataWithIcons?.[0]?.label });

      const finalResponse = {
        employmentData: empDataWithIcons,
        loanData: loanDataWithIcons
      };

      setLoanEmpData(finalResponse);
    } else {
      setLoanEmpData({});
    }
    // toasterControl.success('Saved Successful!');
  }, []);

  useEffect(() => {
    getCategoriesApi();
  }, [getCategoriesApi]);

  return (
    <LoaderWrapper loading={loading}>
      <PageWrapper>
        <Container
          className="container"
          sx={{
            maxWidth: { xs: '95%', sm: '90%', md: '80%', lg: '100%' },
            px: { xs: 2, sm: 3, md: 4 }
          }}
        >
          <Typography
            variant="h4"
            align="center"
            gutterBottom
            className="home-title"
            sx={{
              fontSize: { xs: '1.5rem', sm: '2rem', md: '2rem' }
            }}
          >
            Welcome to Kalolytic Loan Portal
          </Typography>

          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column', // always vertical
              gap: 2, // consistent spacing
              flexWrap: 'wrap'
            }}
          >
            <ButtonGroup
              title="Loan Type"
              // items={loans}
              items={loanEmpData?.loanData || []}
              selectedValue={loanTypeId?.value}
              onSelect={setLoanTypeId}
              iconSize={21}
            />
            <ButtonGroup
              title="Employment Type"
              items={loanEmpData?.employmentData || []}
              selectedValue={empTypeId?.value}
              onSelect={setEmpTypeId}
              iconSize={21}
            />
            <ButtonGroup
              title="Loan Sub Type"
              items={subLoanTypeList?.[0]?.loanSubTypes || []}
              selectedValue={loanSubTypeId?.value}
              onSelect={setLoanSubTypeId}
              iconSize={21}
            />
            <ButtonGroup
              title="Employment Sub Type"
              items={subEmpTypeList?.[0]?.empSubTypes || []}
              selectedValue={empSubTypeId?.value}
              onSelect={setEmpSubTypeId}
              iconSize={21}
            />
          </Box>

          <Box sx={{ width: { xs: '80%', sm: '50%' } }}>
            <Controller
              name="loanAmount"
              control={control}
              defaultValue=""
              rules={{
                required: 'Loan Amount is required',
                validate: (value) => {
                  if (!value) return true; // let "required" handle empty
                  const fakeEvent = { target: { value } };
                  const message = handleVAPT(fakeEvent, 'LOAN_AMOUNT', '', 'AMOUNT_FIELD');
                  return message === '' || message;
                }
              }}
              render={({ field, fieldState }) => (
                <Box sx={{ width: { xs: '100%', sm: '70%' } }}>
                  <TextField
                    fullWidth
                    variant="standard"
                    label="Loan Amount"
                    placeholder="Enter loan amount"
                    value={field.value || ''}
                    // onChange={field.onChange}
                    onChange={handleAmount(field)}
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message}
                  />
                </Box>
              )}
            />

            <Box
              sx={{
                width: { xs: '100%', sm: '70%' },
                display: 'flex',
                justifyContent: { xs: 'space-between', sm: 'flex-start' },
                gap: { xs: 1, sm: 3 },
                fontSize: { xs: '0.8rem', sm: '1rem' }
              }}
              className="loan-amt-note"
            >
              <span>Min. ₹1lac</span>
              <span> Max. ₹1cr</span>
            </Box>
          </Box>

          <Box sx={{ mt: 4 }} align="center">
            <Button
              className="next-btn"
              variant="contained"
              sx={{ width: { xs: '100%', sm: 'auto' } }}
              disabled={!formState.isValid}
              onClick={handleProceed}
            >
              Proceed
            </Button>
          </Box>
        </Container>
      </PageWrapper>
    </LoaderWrapper>
  );
}
