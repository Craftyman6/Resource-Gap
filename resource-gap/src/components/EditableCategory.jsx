import EditableService from "./EditableService";
import EditableSubcategory from "./EditableSubcategory";

function EditableCategory({ category, categoryIndex, setCategories }) {
  const subcategoryTemplate = {name: "New Subcategory", resources: []};
  const serviceTemplate = {name: "New Service", resources: []};

  const handleNameChange = (event) => {
    const name = event.target.value;
    setCategories((currentCategories) =>
      currentCategories.map((currentCategory, index) =>
        index === categoryIndex ? { ...currentCategory, name } : currentCategory
      )
    );
  };

  const createSubcategory = () => {
    setCategories((currentCategories) =>
      currentCategories.map((currentCategory, index) => {
        if (index !== categoryIndex) {
          return currentCategory;
        }

        return {
          ...currentCategory,
          subcategories: [
            ...currentCategory.subcategories,
            { ...subcategoryTemplate },
          ]
        };
      })
    );
  }

  const createService = () => {
    setCategories((currentCategories) =>
      currentCategories.map((currentCategory, index) => {
        if (index !== categoryIndex) {
          return currentCategory;
        }

        return {
          ...currentCategory,
          services: [
            ...currentCategory.services,
            { ...serviceTemplate },
          ]
        };
      })
    );
  }
  
  const removeCategory = () => {
    setCategories((currentCategories =>
      currentCategories.filter((_, index) => index !== categoryIndex)
    ))
  }

  return (
    <>
      <h2>{category.name}</h2>
      <input value={category.name} onChange={handleNameChange} />
      <button onClick={removeCategory}>Remove</button>
      <h3>Subcategories</h3>
      {category.subcategories.map((subcategory, index) => {
        return (
          <EditableSubcategory
            subcategory={subcategory}
            categoryIndex={categoryIndex}
            subcategoryIndex={index}
            setCategories={setCategories}
            key={index}
          />
        )
      })}
      <button onClick={createSubcategory}>Add Subcategory</button>
      <h3>Services</h3>
      {category.services.map((service, index) => {
        return (
          <EditableService
            service={service}
            categoryIndex={categoryIndex}
            serviceIndex={index}
            setCategories={setCategories}
            key={index}
          />
        )
      })}
      <button type="button" onClick={createService}>Add Service</button>
    </>
  )
}

export default EditableCategory;