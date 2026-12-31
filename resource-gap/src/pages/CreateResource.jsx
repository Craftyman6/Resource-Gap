import ResourceFormInput from "../components/ResourceFormInput";
import ResourceFormList from "../components/ResourceFormList";
import ResourceFormCategory from "../components/ResourceFormCategory";
import { useEffect, useState } from "react";
import '../style/CreateResource.css';
import { collection, getDocs } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { toast } from "react-toastify";
import ResourceFormCheckbox from "../components/ResourceFormCheckbox";

function CreateResource() {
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

    // Collect all category inputs as objects into the response object
    response.categories = [];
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
      response.categories = [...response["categories"], {
        name: resourceFormCategory,
        subcategories: subcategories,
        services: services
      }];
    }

    console.log(response);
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
      <h3>For users to create or edit resources of their own.</h3>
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
        {/* Categories */}
        <p>Please select at least one category that correctly labels your resource:</p>
        {categories.map((category) => {
          return (
            <ResourceFormCategory
            category={category}
            key={category.name}/>
          )
        })}

				<button id="submit-button" type="submit">Submit</button>
			</form>
    </>
  );
}

export default CreateResource;