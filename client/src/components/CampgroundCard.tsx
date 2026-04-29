import { Link } from 'react-router-dom';
import { Campground } from '@campdate/shared';
import { useSearchStore } from '../store/searchStore';
import { AmenityTag, SiteTypeTag } from './AmenityTag';

interface CampgroundCardProps {
  campground: Campground;
  isSelected?: boolean;
  onHover?: (id: string | null) => void;
}

export default function CampgroundCard({ campground, isSelected, onHover }: CampgroundCardProps) {
  const { params, toggleFavorite, isFavorite } = useSearchStore();
  const favorite = isFavorite(campground.id);
  const previewImage = campground.images.find((i) => i.isPreview) ?? campground.images[0];

  const detailUrl = `/campground/${campground.id}?arrival=${params.arrivalDate}&departure=${params.departureDate}`;

  return (
    <div
      className={`card group hover:shadow-md transition-shadow duration-200 ${
        isSelected ? 'ring-2 ring-forest-500' : ''
      }`}
      onMouseEnter={() => onHover?.(campground.id)}
      onMouseLeave={() => onHover?.(null)}
    >
      {/* Image */}
      <div className="relative overflow-hidden h-44 bg-stone-100">
        {previewImage ? (
          <img
            src={previewImage.url}
            alt={previewImage.altText || campground.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-forest-100 to-earth-100">
            <span className="text-5xl opacity-50">🏕️</span>
          </div>
        )}

        {/* Availability badge */}
        <div className="absolute top-3 left-3">
          <span className="bg-forest-600 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-sm">
            {campground.availableSites.length} site{campground.availableSites.length !== 1 ? 's' : ''} available
          </span>
        </div>

        {/* Favorite button */}
        <button
          onClick={(e) => { e.preventDefault(); toggleFavorite(campground); }}
          className="absolute top-3 right-3 w-8 h-8 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow hover:scale-110 transition-transform"
          aria-label={favorite ? 'Remove from favorites' : 'Add to favorites'}
        >
          <span className="text-base">{favorite ? '❤️' : '🤍'}</span>
        </button>
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Header */}
        <div className="mb-2">
          <h3 className="font-semibold text-stone-900 text-sm leading-tight line-clamp-2 group-hover:text-forest-700 transition-colors">
            {campground.name}
          </h3>
          <p className="text-xs text-stone-500 mt-0.5">
            {campground.city}{campground.city && campground.state ? ', ' : ''}{campground.state}
            {campground.distanceMiles != null && (
              <span className="ml-2 text-forest-600 font-medium">
                {campground.distanceMiles.toFixed(1)} mi
              </span>
            )}
          </p>
        </div>

        {/* Site types */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          {campground.siteTypes.slice(0, 3).map((t) => (
            <SiteTypeTag key={t} siteType={t} />
          ))}
          {campground.amenities.slice(0, 2).map((a) => (
            <AmenityTag key={a} amenity={a} />
          ))}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-2 border-t border-stone-100">
          <div>
            {campground.avgNightlyRate != null ? (
              <div>
                <span className="text-lg font-bold text-stone-900">
                  ${campground.avgNightlyRate}
                </span>
                <span className="text-xs text-stone-500"> /night</span>
              </div>
            ) : (
              <span className="text-sm text-stone-500">Varies</span>
            )}
          </div>

          <Link
            to={detailUrl}
            className="btn-secondary text-sm px-4 py-2 rounded-xl"
          >
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
}
