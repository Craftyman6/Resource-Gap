function EditableService({ service, categoryIndex, serviceIndex, setCategories }){
  const handleNameChange = (event) => {
    const name = event.target.value;
    setCategories((currentCategories) =>
      currentCategories.map((currentCategory, index) => {
        if (index !== categoryIndex) {
          return currentCategory;
        }

        const replacedService = {
          ...currentCategory.services[serviceIndex],
          name,
        };

        return {
          ...currentCategory,
          services: currentCategory.services.map((currentService, index) =>
            index === serviceIndex ? replacedService : currentService
          ),
        };
      })
    );
  };

  const removeService = () => {
    setCategories((currentCategories) =>
      currentCategories.map((currentCategory, index) => {
        if (index !== categoryIndex) {
          return currentCategory;
        }

        return {
          ...currentCategory,
          services: currentCategory.services.filter((_, index) => index !== serviceIndex)
        };
      })
    );
  };

  return (
    <>
      <input value={service.name} onChange={handleNameChange} />
      <button type="button" onClick={removeService}>Remove</button>
    </>
  )
}

export default EditableService;