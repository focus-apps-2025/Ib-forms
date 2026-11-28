import mongoose from 'mongoose';

const translationCacheSchema = new mongoose.Schema(
  {
    source: { type: String, required: true },
    target: { type: String, required: true },
    text: { type: String, required: true }
  },
  { timestamps: true }
);

translationCacheSchema.index({ source: 1, target: 1 }, { unique: true });

const TranslationCache =
  mongoose.models.TranslationCache ||
  mongoose.model('TranslationCache', translationCacheSchema);

export default TranslationCache;
