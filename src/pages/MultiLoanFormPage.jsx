import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import BasicDetailsForm from './forms/BasicDetailsForm';
import BasicDetailsFormTwo from './forms/BasicDetailsFormTwo';
import PersonalDetailsForm from './forms/PersonalDetailsForm';
import NonIndividualBasicDetails from './forms/NonIndividualBasicDetails';
import NonIndividualPersonalDetails from './forms/NonIndividualPersonalDetails';
import IncomeDetailsForm from './forms/IncomeDetailsForm';
import IncomeSelfEmployedForm from './forms/IncomeSelfEmployedForm';
import IncomeProfessionalForm from './forms/IncomeProfessionalForm';
import OfferPage from './forms/OfferPage';
import PageWrapper from '../components/PageWrapper';
import { Container, Button } from '@mui/material';
import { useForm, FormProvider } from 'react-hook-form';
import BranchSearchDialog from '../components/BranchSearchDialog';
import '../styles/components/formAndButtons.css';
import '../styles/customToast.css';

// ✅ Import Toastify
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function MultiLoanFormPage() {
  const [isStepValid, setIsStepValid] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  // const userDetails = {
  //   dateOfBirth: '04-07-1986',
  //   // email: 'UTTAMWAGHERE73@GMAIL.COM',
  //   emailVerified: false,
  //   fullName: 'Uttam Madhukar Waghere',
  //   kycDocumentType: null,
  //   kycIdentityNumber: null,
  //   kycVerified: false,
  //   panNumber: 'ADHPW6129Q'
  // };
  const applicationData = {
    applicationId: 'LN2410258053',
    empSubtype: 'EMPLOYED',
    incomeDetailsBusinessProffesional: null,
    incomeDetailsSalaried: {
      uanNo: '123456',
      employerName: 'Employer',
      designation: 'Engineer',
      grossMonthlyIncome: '10000.00',
      bonusOvertime: '1000.00',
      emiFixedMonthlyPayments: '1000.00',
      balanceInHand: '9000.00'
    }
  };

  // const userAddressData = {
  //   name: 'Uttam Madhukar Waghere',
  //   gender: null,
  //   customerId: 'a81fef77-5e50-4873-9bbf-902406131c13',
  //   houseOwnership: null,
  //   presentAddressDifferentFromPermanentAddress: true,
  //   aadhaarAddress: {
  //     addressLine1: 'Colive Hostel',
  //     addressLine2: 'Datta Mandir Road Wakad, null',
  //     city: 'Pune',
  //     state: 'Maharashtra',
  //     country: 'India',
  //     pincode: '411057'
  //   },
  //   custAddress: {
  //     addressLine1: 'Colive Hostel',
  //     addressLine2: 'Datta Mandir Road Wakad',
  //     city: 'Pune',
  //     state: 'Maharashtra',
  //     country: 'India',
  //     pincode: '411057'
  //   },
  //   panAddress: {
  //     addressLine1: '',
  //     addressLine2: ', ',
  //     city: '',
  //     state: '',
  //     country: 'India',
  //     pincode: ''
  //   }
  // };

  const [consentUserData, setConsentUserData] = useState({}); // consent user data
  const [addressDetails, setAddressDetails] = useState({}); // user address details
  const [incomeData, setIncomeData] = useState({ ...applicationData }); // Income data
  const [recommendData, setRecommendData] = useState({}); // Recommendation data
  const [step, setStep] = useState(3);

  const { '*': rest, loanType: routeLoanType } = useParams();

  console.log('recommendData old', recommendData);
  // console.log("isStepValid old", isStepValid)

  // Detect consumer category

  const { selectedLoanType, employmentType, isNonIndividual } = useMemo(() => {
    const normalizedRest = rest?.trim().toLowerCase() || '';
    const selectedLoanType = (routeLoanType || '').toLowerCase();

    const isNonIndividual =
      normalizedRest?.includes('nonindividual') || normalizedRest?.includes('non-individual');
    let employmentType = '';
    if (normalizedRest.includes('salaried')) employmentType = 'salaried';
    else if (normalizedRest.includes('business')) employmentType = 'business';
    else if (normalizedRest.includes('professional')) employmentType = 'professional';

    return { selectedLoanType, employmentType, isNonIndividual };
  }, [rest, routeLoanType]);

  const childRef = useRef();
  const navigate = useNavigate();

  const methods = useForm({
    mode: 'onChange',
    reValidateMode: 'onChange',
    shouldFocusError: false,
    defaultValues: {
      fullName: '',
      mobile: '',
      hasAccount: '',
      loanAmount: '',
      panNumber: '',
      dob: '',
      email: '',
      kycNumber: '',
      gender: '',
      presentAddress: '',
      houseOwnership: '',
      sameAsPermanent: false,
      address1: '',
      address2: '',
      city: '',
      state: '',
      pincode: '',
      employerName: '',
      designation: '',
      grossIncome: '',
      bonusOvertime: '',
      totalEmi: '',
      firmName: '',
      grossReceipts: '',
      businessPanNumber: '',
      companyName: '',
      companyAddress: '',
      companyCity: ''
    }
  });
  const { watch, trigger, handleSubmit: handleReduxSubmit } = methods;
  const sameAsPermanent = watch('sameAsPermanent');

  // console.log('incomeData parent', incomeData);

  const handleAddressUpdate = useCallback((data) => {
    setAddressDetails(data);
  }, []);

  const handleIncomeUpdate = useCallback((data) => {
    setIncomeData(data);
  }, []);

  const handleRecommendUpdate = useCallback((data) => {
    setRecommendData(data);
  }, []);

  // const allSteps = useMemo(() => {
  //   return [
  //     <BasicDetailsForm
  //       ref={childRef}
  //       setStep={setStep}
  //       setConsentUserData={setConsentUserData}
  //       setIsStepValid={setIsStepValid}
  //     />,
  //     <BasicDetailsFormTwo
  //       ref={childRef}
  //       consentUserData={consentUserData}
  //       setAddressDetails={setAddressDetails}
  //       setStep={setStep}
  //       addressDetails={addressDetails}
  //       setIsStepValid={setIsStepValid}
  //       handleAddressUpdate={handleAddressUpdate}
  //     />,
  //     <PersonalDetailsForm addressDetails={addressDetails} />,
  //     employmentType === 'salaried' ? (
  //       <IncomeDetailsForm />
  //     ) : employmentType === 'business' ? (
  //       <IncomeSelfEmployedForm />
  //     ) : employmentType === 'professional' ? (
  //       <IncomeProfessionalForm />
  //     ) : null,
  //     <OfferPage />
  //   ].filter(Boolean);
  // }, [employmentType]);

  // const allSteps = (() => {
  //   if (isNonIndividual) {
  //     return [
  //       <NonIndividualBasicDetails />,
  //       <NonIndividualPersonalDetails />,
  //       employmentType === "salaried" ? (
  //         <IncomeDetailsForm incomeData={incomeData} />
  //       ) : employmentType === "business" ? (
  //         <IncomeSelfEmployedForm />
  //       ) : employmentType === "professional" ? (
  //         <IncomeProfessionalForm />
  //       ) : null,
  //       <OfferPage />
  //     ].filter(Boolean);
  //   }

  //   // 👇 Individual flow
  //   return [
  //     <BasicDetailsForm
  //       ref={childRef}
  //       setStep={setStep}
  //       setConsentUserData={setConsentUserData}
  //       setIsStepValid={setIsStepValid}
  //     />,
  //     <BasicDetailsFormTwo
  //       ref={childRef}
  //       consentUserData={consentUserData}
  //       setStep={setStep}
  //       setIsStepValid={setIsStepValid}
  //       handleAddressUpdate={handleAddressUpdate}
  //     />,
  //     <PersonalDetailsForm
  //       ref={childRef}
  //       setStep={setStep}
  //       addressDetails={addressDetails}
  //       handleIncomeUpdate={handleIncomeUpdate}
  //     />,
  //     <IncomeDetailsForm incomeData={incomeData} />,
  //     employmentType === "salaried" ? (
  //       <IncomeDetailsForm incomeData={incomeData} />
  //     ) : employmentType === "business" ? (
  //       <IncomeSelfEmployedForm />
  //     ) : employmentType === "professional" ? (
  //       <IncomeProfessionalForm />
  //     ) : null,
  //     <OfferPage />
  //   ].filter(Boolean);
  // })();

  const allSteps = useMemo(() => {
    if (isNonIndividual) {
      return [
        <NonIndividualBasicDetails key="non-basic" />,
        <NonIndividualPersonalDetails key="non-personal" />,
        employmentType === 'salaried' ? (
          <IncomeDetailsForm incomeData={incomeData} key="income-salaried" />
        ) : employmentType === 'business' ? (
          <IncomeSelfEmployedForm key="income-business" />
        ) : employmentType === 'professional' ? (
          <IncomeProfessionalForm key="income-professional" />
        ) : null,
        <OfferPage key="offer" />
      ].filter(Boolean);
    }

    return [
      <BasicDetailsForm
        ref={childRef}
        key="basic"
        setStep={setStep}
        setConsentUserData={setConsentUserData}
        setIsStepValid={setIsStepValid}
      />,
      <BasicDetailsFormTwo
        ref={childRef}
        key="basic2"
        consentUserData={consentUserData}
        setStep={setStep}
        setIsStepValid={setIsStepValid}
        handleAddressUpdate={handleAddressUpdate}
      />,
      <PersonalDetailsForm
        ref={childRef}
        key="personal"
        setStep={setStep}
        addressDetails={addressDetails}
        handleIncomeUpdate={handleIncomeUpdate}
      />,
      <IncomeDetailsForm
        ref={childRef}
        key="income"
        setStep={setStep}
        incomeData={incomeData}
        handleRecommendUpdate={handleRecommendUpdate}
      />,
      employmentType === 'salaried' ? (
        <IncomeDetailsForm incomeData={incomeData} key="income2" />
      ) : employmentType === 'business' ? (
        <IncomeSelfEmployedForm key="income-business-2" />
      ) : employmentType === 'professional' ? (
        <IncomeProfessionalForm key="income-professional-2" />
      ) : null,
      <OfferPage key="offer-2" recommendData={recommendData} />
    ].filter(Boolean);
  }, [
    isNonIndividual,
    employmentType,
    consentUserData,
    addressDetails,
    incomeData,
    handleAddressUpdate,
    handleIncomeUpdate,
    handleRecommendUpdate,
    childRef
  ]);

  // const allSteps = [
  //   <BasicDetailsForm
  //     ref={childRef}
  //     setStep={setStep}
  //     setConsentUserData={setConsentUserData}
  //     setIsStepValid={setIsStepValid}
  //   />,
  //   <BasicDetailsFormTwo
  //     ref={childRef}
  //     consentUserData={consentUserData}
  //     setStep={setStep}
  //     setIsStepValid={setIsStepValid}
  //     handleAddressUpdate={handleAddressUpdate}
  //   />,
  //   <PersonalDetailsForm ref={childRef} setStep={setStep} addressDetails={addressDetails} handleIncomeUpdate={handleIncomeUpdate} />,
  //   <IncomeDetailsForm incomeData={incomeData} />,
  //   employmentType === 'salaried' ? (
  //     <IncomeDetailsForm />
  //   ) : employmentType === 'business' ? (
  //     <IncomeSelfEmployedForm />
  //   ) : employmentType === 'professional' ? (
  //     <IncomeProfessionalForm />
  //   ) : null,
  //   <OfferPage />
  // ].filter(Boolean);

  const stepFieldsMap = [
    ['mobile', 'hasAccount'], // Step 0
    ['fullName', 'panNumber', 'dob', 'email', 'kycNumber'], // Step 1
    [
      'gender',
      'presentAddress',
      'houseOwnership',
      ...(sameAsPermanent ? ['address1', 'city', 'state', 'pincode'] : [])
    ], // Step 2
    employmentType === 'salaried'
      ? ['employerName', 'designation', 'grossIncome', 'bonusOvertime', 'totalEmi']
      : employmentType === 'business'
        ? ['firmName', 'grossReceipts']
        : employmentType === 'professional'
          ? ['firmName', 'grossReceipts']
          : []
  ];

  const stepToastMessages = {
    0: 'Basic details saved successfully',
    1: 'Additional basic details saved successfully ',
    2: 'Personal details saved successfully ',
    3:
      employmentType === 'salaried'
        ? 'Income details saved successfully '
        : employmentType === 'business'
          ? 'Business income details saved successfully'
          : 'Professional income details saved successfully',
    4: 'Offer details saved successfully'
  };

  const handleClick = () => {
    childRef.current.callChildFunction(); // 👈 call child’s
  };
  const handleAddressClick = () => {
    childRef.current.callAddressFunction(); // call fetch address
  };
  const handleIncomeClick = () => {
    childRef.current.callIncomeFunction(); // call fetch income
  };
  const handleSaveIncomeClick = () => {
    childRef.current.callIncomeSaveFunction(); // save income
  };

  // ✅ Updated handleNext with toast
  const handleNext = async () => {
    const currentStepFields = stepFieldsMap[step] || [];
    const valid = await trigger(currentStepFields);
    if (step === 0) {
      handleClick();
    } else if (step === 1) {
      handleAddressClick();
    } else if (step === 2) {
      handleIncomeClick();
    } else if (step === 3) {
      handleSaveIncomeClick();
    } else if (valid) {
      toast.success(stepToastMessages[step] || 'Saved successfully!', {
        autoClose: 2000,
        position: 'bottom-right'
      });
      setStep((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (step > 0) setStep((prev) => prev - 1);
  };

  const handleSubmit = (data) => {
    console.log('Final payload:', data);
  };
  const handleInterested = () => {
    setIsDialogOpen(true);
  };

  const handleDialogConfirm = () => {
    setIsDialogOpen(false);
    // Pass the selected loanType so the dealer-invoice route can choose the correct page
    navigate(`/dealer-invoice`, { state: { loanType: selectedLoanType } });
  };

  const handleDialogClose = () => {
    setIsDialogOpen(false);
  };

  useEffect(() => {
    if (step > 1) {
      const fieldsToValidate = stepFieldsMap[step] || [];
      trigger(fieldsToValidate).then(setIsStepValid);
    }
    // eslint-disable-next-line
  }, [step]);

  const watchedFields = watch(stepFieldsMap[step] || []);
  useEffect(() => {
    if (step > 1) {
      // const validateStep = async () => {
      //   const fieldsToValidate = stepFieldsMap[step] || [];
      //   const valid = await trigger(fieldsToValidate);
      //   setIsStepValid(valid);
      //   validateStep();
      // };
    }
  }, [watchedFields, step]);

  return (
    <PageWrapper>
      <Container className="container">
        <FormProvider {...methods}>
          <form onSubmit={handleReduxSubmit(handleSubmit)}>
            {allSteps[step]}

            <div className="form-navigation">
              {step > 0 && (
                <Button variant="outlined" className="prev-btn" onClick={handlePrev}>
                  Previous
                </Button>
              )}
              {step === 0 && (
                <Button variant="outlined" className="prev-btn" onClick={() => navigate('/')}>
                  Back to Home
                </Button>
              )}
              {step < allSteps.length - 1 ? (
                <Button
                  className="next-btn"
                  variant="contained"
                  disabled={!isStepValid}
                  onClick={handleNext} // ✅ use updated handleNext
                >
                  Next
                </Button>
              ) : (
                <Button
                  variant="contained"
                  className="next-btn"
                  type="submit"
                  onClick={handleInterested}
                >
                  I Am Interested
                </Button>
              )}
            </div>
          </form>
        </FormProvider>

        <BranchSearchDialog
          open={isDialogOpen}
          onClose={handleDialogClose}
          onConfirm={handleDialogConfirm}
        />

        {/* ✅ Toast container */}
        {/* <ToastContainer autoClose={1000} position="top-bottom" /> */}
      </Container>
    </PageWrapper>
  );
}
