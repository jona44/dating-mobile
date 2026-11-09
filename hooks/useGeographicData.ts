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
                console.error('Failed to fetch geographic metadata:', error);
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
