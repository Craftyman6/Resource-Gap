function EditableSubcategory({ subcategory, categoryIndex, subcategoryIndex, setCategories }){
  const handleNameChange = (event) => {
    const name = event.target.value;
    setCategories((currentCategories) =>
      currentCategories.map((currentCategory, index) => {
        if (index !== categoryIndex) {
          return currentCategory;
        }

        const replacedSubcategory = {
          ...currentCategory.subcategories[subcategoryIndex],
          name,
        };

        return {
          ...currentCategory,
          subcategories: currentCategory.subcategories.map((currentSubcategory, index) =>
            index === subcategoryIndex ? replacedSubcategory : currentSubcategory
          ),
        };
      })
    );
  };

  const removeSubcategory = () => {
    setCategories((currentCategories) =>
      currentCategories.map((currentCategory, index) => {
        if (index !== categoryIndex) {
          return currentCategory;
        }

        return {
          ...currentCategory,
          subcategories: currentCategory.subcategories.filter((_, index) => index !== subcategoryIndex)
        };
      })
    );
  };

  return (
    <>
      <input value={subcategory.name} onChange={handleNameChange} />
      <button type="button" onClick={removeSubcategory}>Remove</button>
    </>
  )
}

export default EditableSubcategory;