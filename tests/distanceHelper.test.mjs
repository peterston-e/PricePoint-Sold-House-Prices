import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
	getDistanceFromLatLonInKm,
	formatDistance,
	buildPostcodeCoordsMap,
	calculateHouseDistance,
} from "../src/app/helpers/distanceHelper.js";

describe("getDistanceFromLatLonInKm()", () => {
	it("returns 0 for identical coordinates", () => {
		assert.equal(getDistanceFromLatLonInKm(51.5074, -0.1278, 51.5074, -0.1278), 0);
	});

	it("calculates London to Birmingham distance accurately", () => {
		const distance = getDistanceFromLatLonInKm(51.5074, -0.1278, 52.4862, -1.8904);
		assert.ok(distance > 162 && distance < 164, `Expected ~163.2 km, got ${distance}`);
	});

	it("calculates short UK postcode distance (~150m)", () => {
		const distanceKm = getDistanceFromLatLonInKm(50.8225, -0.1372, 50.82385, -0.1372);
		const meters = Math.round(distanceKm * 1000);
		assert.ok(meters >= 145 && meters <= 155, `Expected ~150m, got ${meters}m`);
	});

	it("accepts numeric string coordinates from toFixed()", () => {
		const distance = getDistanceFromLatLonInKm("51.507400", "-0.127800", "52.486200", "-1.890400");
		assert.ok(distance > 162 && distance < 164, `Expected ~163.2 km, got ${distance}`);
	});

	it("returns null for invalid coordinates", () => {
		assert.equal(getDistanceFromLatLonInKm(undefined, -0.1278, 52.4862, -1.8904), null);
		assert.equal(getDistanceFromLatLonInKm("abc", -0.1278, 52.4862, -1.8904), null);
	});
});

describe("formatDistance()", () => {
	it("formats distances below 1 km in meters", () => {
		assert.equal(formatDistance(0), "0m");
		assert.equal(formatDistance(0.15), "150m");
		assert.equal(formatDistance(0.9994), "999m");
	});

	it("formats distances >= 1 km in km with 2 decimals", () => {
		assert.equal(formatDistance(1), "1.00 km");
		assert.equal(formatDistance(1.256), "1.26 km");
	});

	it("returns null for null or invalid distances", () => {
		assert.equal(formatDistance(null), null);
		assert.equal(formatDistance(-0.5), null);
		assert.equal(formatDistance(Number.NaN), null);
	});
});

describe("buildPostcodeCoordsMap() & calculateHouseDistance()", () => {
	it("normalizes postcodes and calculates distance case- and whitespace-insensitively", () => {
		const coordsMap = buildPostcodeCoordsMap([
			{ postcode: "BN1 8AB", latitude: 50.82385, longitude: -0.1372 },
			{ postcode: "BAD", latitude: "invalid", longitude: -0.1 },
		]);

		assert.equal(Object.keys(coordsMap).length, 1);
		assert.equal(
			calculateHouseDistance(
				{ latitude: "50.822500", longitude: "-0.137200" },
				"  bn1 8ab ",
				coordsMap
			),
			"150m"
		);
	});

	it("returns null when postcode or user position is missing", () => {
		const coordsMap = buildPostcodeCoordsMap([
			{ postcode: "BN1 8AB", latitude: 50.82385, longitude: -0.1372 },
		]);
		assert.equal(
			calculateHouseDistance({ latitude: 50.8225, longitude: -0.1372 }, "SW1A 1AA", coordsMap),
			null
		);
		assert.equal(calculateHouseDistance(null, "BN1 8AB", coordsMap), null);
	});

	it("handles non-array postcode API results gracefully", () => {
		assert.deepEqual(buildPostcodeCoordsMap(null), {});
		assert.deepEqual(buildPostcodeCoordsMap(undefined), {});
	});
});
