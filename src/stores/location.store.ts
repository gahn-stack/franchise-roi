import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { CityDemographics } from '@/models/Location';

export const useLocationStore = defineStore('location', () => {
  const selectedCity = ref<CityDemographics | null>(null);

  function selectCity(city: CityDemographics) {
    selectedCity.value = city;
  }

  function selectCityById(cityId: string, cities: CityDemographics[]) {
    const city = cities.find((c) => c.id === cityId);
    if (city) selectedCity.value = city;
  }

  function clearSelection() {
    selectedCity.value = null;
  }

  return { selectedCity, selectCity, selectCityById, clearSelection };
});
