"""Positive and negative contact controls for Blender's BVH triangle test."""

from triangle_intersection import triangle_overlap


def tree(points):
    return points


base = tree([(0, 0, 0), (2, 0, 0), (0, 2, 0)])
cases = {
    "coplanar-overlap": ([(.5, .5, 0), (1.5, .5, 0), (.5, 1.5, 0)], True),
    "coplanar-separated": ([(3, 3, 0), (4, 3, 0), (3, 4, 0)], False),
    "parallel-separated": ([(.5, .5, .2), (1.5, .5, .2), (.5, 1.5, .2)], False),
    "piercing": ([(.5, .5, -1), (.5, .5, 1), (1.5, .5, 0)], True),
}
for name, (points, expected) in cases.items():
    actual = triangle_overlap(base, tree(points))
    assert actual == expected, f"{name}: expected {expected}, got {actual}"
    print("D1_CONTACT_CONTROL", name, actual)
