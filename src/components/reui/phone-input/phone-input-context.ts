'use client';

import { createContext } from 'react';
import type * as BasePhoneInput from 'react-phone-number-input';

export type PhoneInputSize = 'sm' | 'default' | 'lg';

export type PhoneInputContextValue = {
  variant: PhoneInputSize;
  popupClassName?: string;
  /** Fired only when the user picks a country from the dropdown (not +prefix). */
  onCountrySelect?: (country: BasePhoneInput.Country) => void;
};

export const PhoneInputContext = createContext<PhoneInputContextValue>({
  variant: 'default',
});
