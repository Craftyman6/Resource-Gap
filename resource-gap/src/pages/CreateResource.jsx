import ResourceFormInput from "../components/ResourceFormInput";
import ResourceFormList from "../components/ResourceFormList";
import '../style/CreateResource.css';

function CreateResource() {

  const handleSubmit = async (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const emptyInputNames = new Set(
      [...event.currentTarget.querySelectorAll("[data-resource-form-input]")]
        .filter((input) => input.value.trim() === "")
        .map((input) => input.name)
    );
    const response = Object.fromEntries(
      [...formData.entries()].filter(([name]) => !emptyInputNames.has(name))
    );

    for (const listElement of event.currentTarget.querySelectorAll(
      "[data-resource-form-list]"
    )) {
      const { resourceFormList } = listElement.dataset;
      const listData = formData.getAll(resourceFormList);
      if (listData.length === 0)
        continue;
      response[resourceFormList] = listData;
    }

    console.log(response);
  }

  return (
    <>
      <h1>Create Resource</h1>
      <p>For users to create or edit resources of their own.</p>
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
        {/* Faxes */}
        <ResourceFormList
        name="faxes"
        question="Please add any fax numbers your organization may have."
        singletonName="fax number"/>
        {/* Website */}
        <ResourceFormInput
        name="website"
        question="What is your organization/resource website? (if applicable)"/>

				<button id="submit-button" type="submit">Submit</button>
			</form>
    </>
  );
}

export default CreateResource;