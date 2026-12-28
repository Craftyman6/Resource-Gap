import ResourceFormInput from "../components/ResourceFormInput";

function CreateResource() {

  const handleSubmit = async (event) => {
    event.preventDefault();
    const response = Object.fromEntries(
      new FormData(event.currentTarget).entries()
    );

    console.log(response);
  }

  return (
    <>
      <h1>Create Resource</h1>
      <p>For users to create or edit resources of their own.</p>
      <form id="create-reource-form" onSubmit={handleSubmit}>
        <ResourceFormInput
          name="organization"
          question="What is your Organization/Resource name?"
          required
        />

        <ResourceFormInput
          name="owner"
          question="Who are you, and what is your affiliation with this organization/resource?"
          required
        />

				<button id="submit-button" type="submit">Submit</button>
			</form>
    </>
  );
}

export default CreateResource;