import conditionalClasses from '@/lib/utils/conditionalClasses';
import TextBox from '../common/TextBox';
import CloudinaryImg from '../common/CloudinaryImg';
import type { ImageTextBlockRes } from '@sanityTypes/derivedTypes';

type ImageTextBlockProps = {
  imageTextData: ImageTextBlockRes;
};

const ImageTextBlock = ({ imageTextData }: ImageTextBlockProps) => {
  if (!imageTextData) return null;

  const { image, imageAlignment, text } = imageTextData;

  return (
    <section
      className={conditionalClasses(
        'flex w-full py-10',
        imageAlignment === 'left' ? 'flex-row' : 'flex-row-reverse'
      )}
    >
      <div className="relative h-auto w-1/2">
        {image?.imageAsset && (
          <CloudinaryImg
            src={image.imageAsset.public_id}
            alt={image.altText}
            className="min-h-auto object-cover"
            sizes="50vw"
          />
        )}
      </div>
      {text && (
        <TextBox
          className="w-1/2"
          title={text.title}
          subtitle={text.subtitle}
          body={text.body}
          alignment={text.alignment}
        />
      )}
    </section>
  );
};

export default ImageTextBlock;
