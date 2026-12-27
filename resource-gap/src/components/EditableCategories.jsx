import { useEffect, useState } from "react";
import { db } from "../../lib/firebase";
import { collection, doc, getDocs, writeBatch } from "firebase/firestore";
import EditableCategory from "./EditableCategory";
import { toast } from "react-toastify";

function EditableCategories() {
  const categoryTemplate = {name: "New Category", subcategories: [], services: []}
  const [categories, setCategories] = useState([]);
  // When loaded, grab all categories from Firestore and load them into the state
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const snapshot = await getDocs(collection(db, "Categories"));
        setCategories(snapshot.docs.map((categoryDoc) => ({
          ...categoryDoc.data(),
          firestoreId: categoryDoc.id,
        })));
      } catch (error) {
        toast.error(error.message);
        console.log(error);
      }
    }
    fetchCategories();
  }, [])

  // Adds a category to the state
  const addCategory = () => {
    setCategories((currentCategories) => [
      ...currentCategories,
      { ...categoryTemplate },
    ]);
  }

  const saveCategories = async () => {
    // Validate categories, subcategories, and services
    if (categories.length === 0) {
      toast.error("Categories cannot be empty");
      return;
    }
    for (const category of categories) {
      if (["", "New Category"].includes(category.name)) {
        toast.error(`A category needs a name`);
        return;
      }
      if (category.subcategories.length === 0) {
        toast.error(`${category.name} has no subcategories`);
        return;
      } else if (category.services.length === 0) {
        toast.error(`${category.name} has no services`);
        return;
      }
      for (const subcategory of category.subcategories) {
        if (["", "New Subcategory"].includes(subcategory.name)) {
          toast.error(`A subcategory in ${category.name} needs a name`);
          return;
        }
      }
      for (const service of category.services) {
        if (["", "New Service"].includes(service.name)) {
          toast.error(`A service in ${category.name} needs a name`);
          return;
        }
      }
    }
    // If all validations passed, update Firestore category entries
    try {
      // Grab the current category collection from Firestore
      const categoryCollection = collection(db, "Categories");
      const snapshot = await getDocs(categoryCollection);
      const oldCategories = snapshot.docs.map((categoryDoc) => ({
        ...categoryDoc.data(),
        firestoreId: categoryDoc.id,
      }));
      const batch = writeBatch(db);
      // Create Set objects of Firestore IDs with both the old and current collection
      // New categories are disincluded since they don't have a Firestore ID yet
      const oldCategoryIds = new Set(oldCategories.map((category) => category.firestoreId));
      const currentCategoryIds = new Set(
        categories.map((category) => category.firestoreId).filter(Boolean)
      );

      // Update or add categories from the current collection into Firestore
      const savedCategories = categories.map((category) => {
        const { firestoreId, ...categoryData } = category;
        if (firestoreId && oldCategoryIds.has(firestoreId)) {
          batch.update(doc(categoryCollection, firestoreId), categoryData);
          return category;
        }

        const categoryRef = doc(categoryCollection);
        batch.set(categoryRef, categoryData);
        return { ...category, firestoreId: categoryRef.id };
      });

      // Remove categories that don't exit in the current collection
      oldCategories.forEach((category) => {
        if (!currentCategoryIds.has(category.firestoreId)) {
          batch.delete(doc(categoryCollection, category.firestoreId));
        }
      });

      // Commit changes to Firestore and finish
      await batch.commit();
      setCategories(savedCategories);
      toast.success("Categories saved successfully");

    } catch (error) {
      toast.error(error.message);
      console.log(error);
    }
  }

  return (
    <>
      <h1>Categories</h1>
      <p>Every category, subcategory, and service. New ones can be added, old ones can be removed, and their names can be changed.</p>
      {categories.map((category, index) => {
        return (
          <EditableCategory
            category={category}
            categoryIndex={index}
            setCategories={setCategories}
            key={index}
          />
        )
      })}
      <button onClick={addCategory}>Add Category</button>
      <button onClick={saveCategories}>Save</button>
    </>
  );
}

export default EditableCategories;