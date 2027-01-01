import ResourceFormInput from "../components/ResourceFormInput";
import ResourceFormList from "../components/ResourceFormList";
import { useEffect, useState } from "react";
import '../style/CreateResource.css';
import {
  arrayUnion,
  collection,
  doc,
  getDocs,
  writeBatch,
} from "firebase/firestore";
import { db } from "../../lib/firebase";
import { toast } from "react-toastify";
import ResourceFormCheckbox from "../components/ResourceFormCheckbox";
import ResourceFormRadio from "../components/ResourceFormRadio";
import ResourceFormCategories from "../components/ResourceFormCategories";
import { useAuth } from '../../context/useAuth';

function CreateResource() {
  const { user } = useAuth();
  const [categories, setCategories] = useState([]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    // Collect non-empty text inputs into the response object
    const formData = new FormData(event.currentTarget);
    const nonEmptyTextInputNames = new Set(
      [...event.currentTarget.querySelectorAll("input")]
        .filter(
          (input) =>
            input.type === "text" &&
            input.value.trim() !== "" &&
            !input.hasAttribute("data-resource-form-checkbox-other")
        )
        .map((input) => input.name)
    );
    const response = Object.fromEntries(
      [...formData.entries()].filter(([name]) => nonEmptyTextInputNames.has(name))
    );

    // Add user id from authentication into response object
    try {
      response.uid = user.uid;
    } catch (error) {
      toast.error(error.message);
      return;
    }

    // Collect all list inputs as objects into the response object
    for (const listElement of event.currentTarget.querySelectorAll(
      "[data-resource-form-list]"
    )) {
      const { resourceFormList } = listElement.dataset;
      const listData = formData.getAll(resourceFormList);
      if (listData.length === 0)
        continue;
      response[resourceFormList] = listData;
    }

    // Collect all checkbox inputs as objects into the response object
    for (const checkboxElement of event.currentTarget.querySelectorAll(
      "[data-resource-form-checkbox]"
    )) {
      const { resourceFormCheckbox } = checkboxElement.dataset;
      const submittedOptions = formData.getAll(resourceFormCheckbox);
      const selectedOptions = submittedOptions.filter((option) => option !== "Other");
      const otherInput = checkboxElement.querySelector(
        "[data-resource-form-checkbox-other]"
      );
      if (submittedOptions.includes("Other")) {
        const otherValue = otherInput?.value.trim();
        if (otherValue) {
          selectedOptions.push(otherValue);
        }
      }
      if (selectedOptions.length === 0)
        continue;
      response[resourceFormCheckbox] = selectedOptions;
    }

    // Collect all radio button inputs as objects into the response object
    for (const radioElement of event.currentTarget.querySelectorAll(
      "[data-resource-form-radio]"
    )) {
      const { resourceFormRadio } = radioElement.dataset;
      const radioData = formData.getAll(resourceFormRadio);
      if (radioData.length !== 1)
        continue;
      response[resourceFormRadio] = radioData[0];
    }

    // Collect all category inputs as objects into the response object
    let categories = [];
    for (const categoryElement of event.currentTarget.querySelectorAll(
      "[data-resource-form-category]"
    )) {
      // Get the category name from html marker
      const { resourceFormCategory } = categoryElement.dataset;
      // Skip category if it was not selected
      const categoryData = formData.getAll(resourceFormCategory);
      if (categoryData.length === 0)
        continue;

      // Find selected subcategories
      let subcategories = [];
      for (const subcategoryElement of categoryElement.querySelectorAll(
        "[data-resource-form-subcategory]"
      )) {
        // Get the subcategory name from html marker
        const { resourceFormSubcategory } = subcategoryElement.dataset;
        // Skip subcategory if it was not selected
        const subcategoryData = formData.getAll(resourceFormSubcategory);
        if (subcategoryData.length === 0)
          continue;
        // Save subcategory
        subcategories = [...subcategories, resourceFormSubcategory];
      }

      // Find selected services
      let services = [];
      for (const serviceElement of categoryElement.querySelectorAll(
        "[data-resource-form-service]"
      )) {
        // Get the service name from html marker
        const { resourceFormService } = serviceElement.dataset;
        // Skip service if it was not selected
        const serviceData = formData.getAll(resourceFormService);
        if (serviceData.length === 0)
          continue;
        // Save service
        services = [...services, resourceFormService];
      }

      // Add category to responce object
      categories = [...categories, {
        name: resourceFormCategory,
        subcategories: subcategories,
        services: services
      }];
    }

    // Firestore time!
    // Creates a new resource document, along with a subcollection of all its categories
    try {
      const batch = writeBatch(db);
      // Create the resource
      const resourceRef = doc(collection(db, "Resources"));
      batch.set(resourceRef, response);
      // Add category documents into the resource via a new Categories subcollection
      const resourceCategories = collection(resourceRef, "Categories");
      for (const category of categories) {
        batch.set(doc(resourceCategories), category);
      }
      // Add references to the document to the global Categories collection
      const categoriesCollection = collection(db, "Categories");
      const snapshot = await getDocs(categoriesCollection);
      const categoryDocs = snapshot.docs;
      for (const category of categories) {
        // CATEGORIES
        // Grab the category document reference from base category object
        const foundCategoryDoc = categoryDocs.find((doc) => doc.data().name === category.name);
        if (!foundCategoryDoc) {
          continue;
        }
        // Set the resource to be added to the category if it was not already there
        const existingResources = foundCategoryDoc.data().resources;
        const categoryUpdate = {};
        if (
          !Array.isArray(existingResources)
          || !existingResources.includes(resourceRef.id)
        ) {
          categoryUpdate.resources = arrayUnion(resourceRef.id);
        }

        // SUBCATEGORIES
        // Keep track of subcategory changes
        const updatedSubcategories = [
          ...(foundCategoryDoc.data().subcategories ?? []),
        ];
        let subcategoriesChanged = false;
        // Add every subcategory to the list if they weren't there before
        for (const subcategory of category.subcategories) {
          // Find the index of the subcategory in Firestore
          const subcategoryIndex = updatedSubcategories.findIndex(
            (currentSubcategory) =>
              currentSubcategory.name === subcategory
          );
          if (subcategoryIndex === -1) {
            continue;
          }
          const foundSubcategory = updatedSubcategories[subcategoryIndex];
          // Skip if the resource has already been added to that subcategory's resource list
          const existingSubcategoryResources = foundSubcategory.resources;
          if (
            Array.isArray(existingSubcategoryResources)
            && existingSubcategoryResources.includes(resourceRef.id)
          ) {
            continue;
          }
          // Track the addition of the resource
          updatedSubcategories[subcategoryIndex] = {
            ...foundSubcategory,
            resources: [
              ...(Array.isArray(existingSubcategoryResources)
                ? existingSubcategoryResources
                : []),
              resourceRef.id,
            ],
          };
          subcategoriesChanged = true;
        }
        // Set the resources to be updated
        if (subcategoriesChanged) {
          categoryUpdate.subcategories = updatedSubcategories;
        }

        // SERVICES
        // Keep track of service changes
        const updatedServices = [
          ...(foundCategoryDoc.data().services ?? []),
        ];
        let servicesChanged = false;
        // Add every service to the list if they weren't there before
        for (const service of category.services) {
          // Find the index of the service in Firestore
          const serviceIndex = updatedServices.findIndex(
            (currentService) =>
              currentService.name === service
          );
          if (serviceIndex === -1) {
            continue;
          }
          const foundService = updatedServices[serviceIndex];
          // Skip if the resource has already been added to that service's resource list
          const existingServiceResources = foundService.resources;
          if (
            Array.isArray(existingServiceResources)
            && existingServiceResources.includes(resourceRef.id)
          ) {
            continue;
          }
          // Track the addition of the resource
          updatedServices[serviceIndex] = {
            ...foundService,
            resources: [
              ...(Array.isArray(existingServiceResources)
                ? existingServiceResources
                : []),
              resourceRef.id,
            ],
          };
          servicesChanged = true;
        }
        // Set the resources to be updated
        if (servicesChanged) {
          categoryUpdate.services = updatedServices;
        }
        // Update the category with changes
        if (Object.keys(categoryUpdate).length > 0) {
          batch.update(foundCategoryDoc.ref, categoryUpdate);
        }
      }

      await batch.commit();
      toast.success("Resource created successfully!");
    } catch (error) {
      toast.error(error.message);
      console.log(error);
    }
  }

  // Fetch category info on load
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const snapshot = await getDocs(collection(db, "Categories"));
        setCategories(snapshot.docs.map((categoryDoc) => ({
          ...categoryDoc.data()
        })));
      } catch (error) {
        toast.error(error.message);
        console.log(error);
      }
    }
    fetchCategories();
  }, [])

  return (
    <>
      <h1>Create Resource</h1>
      <h3>Fill out the following form to create a resource on the site</h3>
      <form id="create-reource-form" onSubmit={handleSubmit}>
        {/* Organization */}
        <ResourceFormInput
        name="organization"
        question="What is your Organization/Resource name?"
        required/>
        {/* Owner */}
        <ResourceFormInput
        name="owner"
        question="Who are you, and what is your affiliation with this organization/resource?"
        required/>
        {/* Cities */}
        <ResourceFormList
        name="cities"
        question="What city/cities is your organization/resource located in?"
        required
        singletonName="city"/>
        {/* Counties */}
        <ResourceFormList
        name="counties"
        question="What county/counties is your organization/resource located in?"
        required
        singletonName="county"/>
        {/* Served counties */}
        <ResourceFormList
        name="servedCounties"
        question="What county/counties does your organization/resource serve?"
        required
        singletonName="served county"/>
        {/* State */}
        <ResourceFormInput
        name="state"
        question="What state is your organization/resource located in?"
        required/>
        {/* Locations */}
        <ResourceFormList
        name="locations"
        question="Please add any adresses/locations in which your organization/resource is based in."
        singletonName="location"/>
        {/* PHone numbers */}
        <ResourceFormList
        name="phones"
        question="Please add any phone numbers your organization may have."
        singletonName="phone number"/>
        {/* Faxes */}
        <ResourceFormList
        name="faxes"
        question="Please add any fax numbers your organization may have."
        singletonName="fax number"/>
        {/* Hours */}
        <ResourceFormInput
        name="hours"
        question="What is your organization's hours of operation?"
        required/>
        {/* Website */}
        <ResourceFormInput
        name="website"
        question="What is your organization/resource website? (if applicable)"/>
        {/* Categories */}
        <ResourceFormCategories
        categories={categories}/>
        {/* Type */}
        <ResourceFormCheckbox
        name="types"
        question="What is your organization/resource type?"
        options={[
          "Organization",
          "Government Agency",
          "Healthcare Provider",
          "Hotline",
          "Food Pentry/Meal site",
          "Transportation Provider",
          "Online Resource",
          "National Resource",
          "Emergency Service",
          "Program Information"
        ]}
        singletonName="type"
        required/>
        {/* Population */}
        <ResourceFormCheckbox
        name="populations"
        question="What is your organization/resource's target population?"
        options={[
          "General Population",
          "Older Adults/Seniors",
          "Adults",
          "Children",
          "Adolescents/Young Adults",
          "Families",
          "Caregivers",
          "Pregnant Individuals",
          "Women",
          "Men",
          "Veterans",
          "Individuals with Disabilities",
          "Individuals with Mental Health Needs",
          "Individuals with Substance Use Disorders",
          "Individuals Experiencing Homelessness",
          "Individuals with a Low Income",
          "Uninsured Individuals",
          "Underinsured Individuals",
          "Insured Individuals",
          "Medicare Beneficiaries",
          "Individuals with Chronic Conditions",
          "Individuals with Serious Illness",
          "Individuals Needing Post-Acute Care",
          "Individuals Returning to the Community",
          "Justice-Involved Individuals",
          "LGBTQ+ Community",
          "BIPOC Populations",
        ]}
        singletonName="population"
        required/>
        {/* Geographic area */}
        <ResourceFormInput
        name="geographicArea"
        question="What geographic area does your organization/resource serve?"
        required/>
        {/* Eligability requirements */}
        <ResourceFormCheckbox
        name="eligabilityRequirements"
        question="What are your organization/resource's eligability requirements?"
        options={[
          "No Eligability Requirements",
          "Age-Based",
          "Income-Based",
          "Insurance-Based",
          "Medicaid Required",
          "Medicare Required",
          "Uninsured Only",
          "Underinsured",
          "Disability-Based",
          "Diagnosis/Condition-Based",
          "Gender-Based",
          "Service Need-Based",
          "Geographic Requirement",
          "Residency Requirement",
          "Veteran Status",
          "Homelessness/Housing Insecurity",
          "Pregnancy",
          "Caregiver Status",
          "Employment Status",
          "Referal-Based"
        ]}
        singletonName="eligability requirement"
        required/>
        {/* Referral requirement */}
        <ResourceFormRadio
        name="referral"
        question="Is a referral required for your organization/resource's service(s)?"
        options={[
          "Yes",
          "No",
          "Sometimes",
          "Depends on Insurance",
          "Depends on Service",
          "Unknown",
          "Contact us for information"
        ]}
        singletonName="referral requirement"
        required/>
        {/* Referral type */}
        <ResourceFormInput
        name="referraltype"
        question="If a referral is needed, what type of referral is included?"
        subText="Examples: Provider Referral, Professional Referral, Court/Legal Referral, Referral Required for Certain Services"/>
        {/* Accessibility features */}
        <ResourceFormCheckbox
        name="accessibilityFeatures"
        question="What accessibility features does your organization/resource offer?"
        options={[
          "ADA Accessible",
          "Wheelchair Accessible",
          "Accessible Entrance",
          "Accessible Restroom",
          "Elevator Accessible",
          "Accessible Parking",
          "Transportation Accessible",
          "Home-Based Services",
          "Interpreter Services",
          "Language Assistance",
          "ASL Available",
          "Hearing Assistance",
          "Large Print",
          "Braille",
          "Accessible Documents",
          "TDD (Telecommunications Device for the Deaf)",
          "TTY (Teletypewriter)",
          "Telehealth Available",
          "Mobile/Outreach Services",
          "Home Visits",
          "Evening Hours",
          "Weekend Hours",
          "Walk-in Services",
          "Online Application",
          "Phone Application",
          "Accessibility Information Not Available"
        ]}
        singletonName="accessibilty requirement"
        required/>
        {/* Interpreter services */}
        <ResourceFormInput
        name="interpreterServices"
        question="If you offer interpreter services or language assistance, what languages are available?"/>
        { /* Payment options */}
        <ResourceFormCheckbox
        name="paymentOptions"
        question="What insurance/payment options does your organization/resource accept?"
        options={[
          "We don't accept insurance",
          "Medicare",
          "Managed Medicare",
          "Medicaid",
          "Managed Medicaid",
          "Private Insurance",
          "Self-Pay",
          "Uninsured",
          "Unknown",
          "Free Services",
          "Contact us for information"
        ]}
        singletonName="payment option"
        required/>
        { /* Payment requirements */}
        <ResourceFormCheckbox
        name="paymentRequirements"
        question="What are the costs or payment requirements for your organization/resource services?"
        options={[
          "Free",
          "No Cost for Eligable Individuals",
          "Copay Required",
          "Sliding Scale",
          "Deductible May Apply",
          "Self-Pay",
          "Fees Vary by Service",
          "Payment Plan Available",
          "Financial Assistance Available",
          "Unknown",
          "Contact us for information"
        ]}
        singletonName="payment requirement"
        required/>
        {/* Additional information */}
        <ResourceFormInput
        name="additionalInformation"
        question="Is there any additional information you would like to provide?"
        subText="Thank you for taking your time to fill out this form!"/>

				<button id="submit-button" type="submit">Submit</button>
			</form>
    </>
  );
}

export default CreateResource;