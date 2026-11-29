import { CITY_CHOICES, COUNTRY_CHOICES, ETHNICITY_CHOICES } from '@/constants/choices';
import { profileService } from '@/services/profileService';
import { useEffect, useState } from 'react';

export interface Metadata {
    countries: string[];
    geographic_data: {
        [key: string]: {
            demonym: string;
            cities: string[];
            ethnicities: [string, string][];
        };
    };
    base_ethnicities: { value: string; label: string }[];
}

const FALLBACK_METADATA: Metadata = {
    countries: COUNTRY_CHOICES.map((c) => c.value),
    geographic_data: COUNTRY_CHOICES.reduce((acc, c) => {
        const countryCities = CITY_CHOICES
            .filter((city) => city.label.includes(c.value) || (c.value === 'South Africa' && city.label.includes(', SA')))
            .map((city) => city.value);
        acc[c.value] = {
            demonym: c.value,
            cities: countryCities,
            ethnicities: ETHNICITY_CHOICES.map((e) => [e.value, e.label] as [string, string]),
        };
        return acc;
    }, {} as Metadata['geographic_data']),
    base_ethnicities: ETHNICITY_CHOICES,
};

export function useGeographicData(selectedCountry: string) {
    const [metadata, setMetadata] = useState<Metadata | null>(null);
    const [availableCities, setAvailableCities] = useState<string[]>([]);
    const [availableEthnicities, setAvailableEthnicities] = useState<{ value: string; label: string }[]>([]);
    const [selectedDemonym, setSelectedDemonym] = useState<string>('');

    useEffect(() => {
        const fetchMetadata = async () => {
            try {
                const data = await profileService.getGeographicMetadata();
                setMetadata(data);
            } catch (error) {
                console.error('Failed to fetch geographic metadata, using fallback:', error);
                setMetadata(FALLBACK_METADATA);
            }
        };
        fetchMetadata();
    }, []);

    useEffect(() => {
        if (!metadata) return;

        if (selectedCountry && metadata.geographic_data[selectedCountry]) {
            const countryData = metadata.geographic_data[selectedCountry];
            setAvailableCities(countryData.cities);
            setSelectedDemonym(countryData.demonym || '');

            // Only show country-specific ethnic groups
            const countryEthnicities = countryData.ethnicities.map(([value, label]) => ({ value, label }));
            setAvailableEthnicities(countryEthnicities);
        } else {
            // No country selected - no ethnicities to show
            setAvailableCities([]);
            setAvailableEthnicities([]);
            setSelectedDemonym('');
        }
    }, [selectedCountry, metadata]);

    return {
        countries: metadata?.countries || [],
        availableCities,
        availableEthnicities,
        selectedDemonym,
        isLoading: !metadata
    };
}
