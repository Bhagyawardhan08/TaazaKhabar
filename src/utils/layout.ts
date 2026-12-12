import { wp, hp, ms, SCREEN } from '../utils/responsive';

export const SPACING = {
  screenPadding: wp(14),
  cardPadding: wp(14),
  xs: wp(4),
  sm: wp(8),
  md: wp(12),
  lg: wp(16),
  xl: wp(24),
};

export const RADIUS = {
  xs: wp(4),
  sm: wp(8),
  md: wp(12),
  lg: wp(16),
  pill: wp(50),
};

export const FONT_SIZE = {
  xs: ms(11.5),
  sm: ms(13.5),
  md: ms(15),
  lg: ms(19),
  xl: ms(22),
};

export const CARD_HEIGHT = {

  mainFeatured: Math.round(SCREEN.height * 0.56),
  secondaryFeatured: hp(200),
  articleBanner: hp(230),
  adBanner: hp(140),
};