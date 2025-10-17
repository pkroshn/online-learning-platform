// client/src/pages/CourseDetails.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import ReviewForm from "../components/ReviewForm";
import ReviewList from "../components/ReviewList";

const CourseDetails = ({ courseId }) => {
  const [course, setCourse] = useState(null);
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    const fetchCourse = async () => {
      const { data } = await axios.get(`/api/courses/${courseId}`);
      setCourse(data);
      setReviews(data.reviews || []);
    };
    fetchCourse();
  }, [courseId]);

  const handleNewReview = (review) => setReviews([review, ...reviews]);

  if (!course) return <p>Loading...</p>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{course.title}</h1>
      <p>{course.description}</p>

      {/* Reviews Section */}
      <div>
        <h2 className="text-xl font-semibold mb-2">Reviews</h2>
        <ReviewForm courseId={courseId} onReviewSubmit={handleNewReview} />
        <ReviewList reviews={reviews} />
      </div>
    </div>
  );
};

export default CourseDetails;
