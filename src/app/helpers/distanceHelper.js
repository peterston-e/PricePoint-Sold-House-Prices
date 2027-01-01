export function deg2rad(deg) {
	return deg * (Math.PI / 180);
}

export function getDistanceFromLatLonInKm(lat1, lon1, lat2, lon2) {
	const parsedLat1 = Number(lat1);
	const parsedLon1 = Number(lon1);
	const parsedLat2 = Number(lat2);
	const parsedLon2 = Number(lon2);

	if (
		!Number.isFinite(parsedLat1) ||
		!Number.isFinite(parsedLon1) ||
		!Number.isFinite(parsedLat2) ||
		!Number.isFinite(parsedLon2)
	) {
		return null;
	}

	const R = 6371; // Radius of the earth in km
	const dLat = deg2rad(parsedLat2 - parsedLat1);
	const dLon = deg2rad(parsedLon2 - parsedLon1);
	const a =
		Math.sin(dLat / 2) * Math.sin(dLat / 2) +
		Math.cos(deg2rad(parsedLat1)) *
			Math.cos(deg2rad(parsedLat2)) *
			Math.sin(dLon / 2) *
			Math.sin(dLon / 2);
	const clampedA = Math.min(1, Math.max(0, a));
	const c = 2 * Math.atan2(Math.sqrt(clampedA), Math.sqrt(1 - clampedA));
	return R * c;
}

export function formatDistance(distanceKm) {
	if (distanceKm == null || !Number.isFinite(distanceKm) || distanceKm < 0) {
		return null;
	}
	if (distanceKm < 1) {
		return `${Math.round(distanceKm * 1000)}m`;
	}
	return `${distanceKm.toFixed(2)} km`;
}

export function normalizePostcode(postcode) {
	return typeof postcode === "string" ? postcode.trim().toUpperCase() : "";
}

export function buildPostcodeCoordsMap(postcodeResults) {
	if (!Array.isArray(postcodeResults)) {
		return {};
	}

	return postcodeResults.reduce((acc, entry) => {
		const key = normalizePostcode(entry?.postcode);
		const latitude = Number(entry?.latitude);
		const longitude = Number(entry?.longitude);
		if (key && Number.isFinite(latitude) && Number.isFinite(longitude)) {
			acc[key] = { latitude, longitude };
		}
		return acc;
	}, {});
}

export function calculateHouseDistance(
	userPosition,
	housePostcode,
	postcodeCoords
) {
	if (!userPosition || !postcodeCoords) {
		return null;
	}

	const coords = postcodeCoords[normalizePostcode(housePostcode)];
	if (!coords) {
		return null;
	}

	const distanceKm = getDistanceFromLatLonInKm(
		userPosition.latitude,
		userPosition.longitude,
		coords.latitude,
		coords.longitude
	);

	return formatDistance(distanceKm);
}
