import React, { useState, useEffect } from "react";
import Tag from "../../components/Input/Tag";
import { MdClose } from "react-icons/md";
import { motion } from "framer-motion";
import axiosInstance from "../../utils/axiosInstance";

const AddEditNotes = ({
  noteData,
  type,
  getAllNotes,
  onClose,
}) => {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tags, setTags] = useState([]);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] =
    useState(false);

  const [isAiLoading, setIsAiLoading] =
    useState(false);

  useEffect(() => {
    if (noteData) {
      setTitle(noteData.title || "");
      setContent(noteData.content || "");
      setTags(noteData.tags || []);
    }

    document
      .getElementById("title-input")
      ?.focus();
  }, [noteData]);

  // AI Summarize
  const summarizeNote = async () => {
    if (!content.trim()) {
      setError(
        "Please write some content first"
      );
      return;
    }

    try {
      setIsAiLoading(true);
      setError("");

      const response =
        await axiosInstance.post(
          "/summarize-note",
          {
            content,
          }
        );

      if (response.data?.summary) {
        setContent(response.data.summary);
      }
    } catch (error) {
      console.log(error);

      setError(
        error.response?.data?.message ||
        "AI summarization failed"
      );
    } finally {
      setIsAiLoading(false);
    }
  };

  // Add Note
  const addNewNote = async () => {
    try {
      setIsSubmitting(true);

      const response =
        await axiosInstance.post("/add-note", {
          title,
          content,
          tags,
        });

      if (response.data?.note) {
        getAllNotes();
        onClose();
      }
    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Failed to add note"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Edit Note
  const editNote = async () => {
    try {
      setIsSubmitting(true);

      if (!noteData?._id) {
        setError("Note ID not found");
        return;
      }

      const response =
        await axiosInstance.put(
          `/edit-note/${noteData._id}`,
          {
            title,
            content,
            tags,
          }
        );

      if (response.data?.note) {
        getAllNotes();
        onClose();
      }
    } catch (error) {
      console.log(error);

      setError(
        error.response?.data?.message ||
        "Failed to update note"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Submit Handler
  const handleSubmit = () => {
    if (!title.trim()) {
      setError("Please enter title");
      return;
    }

    if (!content.trim()) {
      setError("Please enter content");
      return;
    }

    setError("");

    if (type === "edit") {
      editNote();
    } else {
      addNewNote();
    }
  };

  return (
    <motion.div
      className="relative bg-white rounded-xl shadow-lg p-5 border border-green-200"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      {/* Close Button */}
      <button
        onClick={onClose}
        className="absolute top-3 right-3 text-gray-500 hover:text-red-500"
      >
        <MdClose size={22} />
      </button>

      {/* Title */}
      <div className="flex flex-col gap-2">
        <label className="text-sm font-semibold text-green-700">
          TITLE
        </label>

        <input
          id="title-input"
          type="text"
          placeholder="Enter title"
          value={title}
          onChange={(e) =>
            setTitle(e.target.value)
          }
          className="border rounded-lg px-3 py-2 outline-none focus:border-green-500"
        />
      </div>

      {/* Content */}
      <div className="flex flex-col gap-2 mt-5">
        <label className="text-sm font-semibold text-green-700">
          CONTENT
        </label>

        <textarea
          id="content-input"
          rows={8}
          placeholder="Write note content..."
          value={content}
          onChange={(e) =>
            setContent(e.target.value)
          }
          className="border rounded-lg px-3 py-2 outline-none focus:border-green-500 resize-none"
        />
      </div>

      {/* Tags */}
      <div className="mt-5">
        <label className="text-sm font-semibold text-green-700">
          TAGS
        </label>

        <Tag tags={tags} setTags={setTags} />
      </div>

      {/* Error */}
      {error && (
        <p className="text-red-500 text-sm mt-4">
          {error}
        </p>
      )}

      {/* AI Button */}
      <button
        type="button"
        onClick={summarizeNote}
        disabled={isAiLoading}
        className="w-full mt-5 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg transition-all"
      >
        {isAiLoading
          ? "Summarizing..."
          : "AI Summarize"}
      </button>

      {/* Submit Button */}
      <button
        onClick={handleSubmit}
        disabled={isSubmitting}
        className="w-full mt-4 bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg transition-all"
      >
        {isSubmitting
          ? type === "edit"
            ? "Updating..."
            : "Adding..."
          : type === "edit"
            ? "Update Note"
            : "Add Note"}
      </button>
    </motion.div>
  );
};

export default AddEditNotes;