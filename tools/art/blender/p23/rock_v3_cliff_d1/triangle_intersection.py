"""Triangle overlap including coplanar areas, for whitebox validation."""

EPS = 1e-7  # metres; well below the approved minimum 4.48 mm shell gap


def sub(a, b):
    return tuple(a[i] - b[i] for i in range(3))


def cross(a, b):
    return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])


def dot(a, b):
    return sum(a[i] * b[i] for i in range(3))


def aabb_overlap(a, b, eps=EPS):
    return all(not (max(p[i] for p in a) < min(p[i] for p in b) - eps or
                    max(p[i] for p in b) < min(p[i] for p in a) - eps) for i in range(3))


def cross2(a, b, c):
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])


def on_segment(a, b, p, eps):
    return min(a[0], b[0]) - eps <= p[0] <= max(a[0], b[0]) + eps and \
           min(a[1], b[1]) - eps <= p[1] <= max(a[1], b[1]) + eps


def segments2(a, b, c, d, eps):
    x, y, z, w = cross2(a, b, c), cross2(a, b, d), cross2(c, d, a), cross2(c, d, b)
    if (x > eps and y < -eps or x < -eps and y > eps) and \
       (z > eps and w < -eps or z < -eps and w > eps):
        return True
    return (abs(x) <= eps and on_segment(a, b, c, eps) or
            abs(y) <= eps and on_segment(a, b, d, eps) or
            abs(z) <= eps and on_segment(c, d, a, eps) or
            abs(w) <= eps and on_segment(c, d, b, eps))


def inside2(p, tri, eps):
    signs = [cross2(tri[i], tri[(i + 1) % 3], p) for i in range(3)]
    return not (min(signs) < -eps and max(signs) > eps)


def coplanar_overlap(a, b, normal, eps):
    drop = max(range(3), key=lambda i: abs(normal[i]))
    aa = [tuple(p[i] for i in range(3) if i != drop) for p in a]
    bb = [tuple(p[i] for i in range(3) if i != drop) for p in b]
    if any(segments2(aa[i], aa[(i + 1) % 3], bb[j], bb[(j + 1) % 3], eps)
           for i in range(3) for j in range(3)):
        return True
    return inside2(aa[0], bb, eps) or inside2(bb[0], aa, eps)


def point_in_triangle(p, tri, normal, eps):
    length2 = dot(normal, normal)
    edge_signs = [dot(cross(sub(tri[(i + 1) % 3], tri[i]), sub(p, tri[i])), normal)
                  for i in range(3)]
    return min(edge_signs) >= -eps * length2


def edge_hits_triangle(edge, tri, normal, eps):
    d0, d1 = (dot(normal, sub(p, tri[0])) for p in edge)
    norm = dot(normal, normal) ** .5
    if d0 > eps * norm and d1 > eps * norm or d0 < -eps * norm and d1 < -eps * norm:
        return False
    if abs(d0 - d1) <= eps * norm:
        return False
    t = d0 / (d0 - d1)
    if t < -eps or t > 1 + eps:
        return False
    point = tuple(edge[0][i] + t * (edge[1][i] - edge[0][i]) for i in range(3))
    return point_in_triangle(point, tri, normal, eps)


def triangle_overlap(a, b, eps=EPS):
    if not aabb_overlap(a, b, eps):
        return False
    na = cross(sub(a[1], a[0]), sub(a[2], a[0]))
    nb = cross(sub(b[1], b[0]), sub(b[2], b[0]))
    la, lb = dot(na, na) ** .5, dot(nb, nb) ** .5
    if la < eps * eps or lb < eps * eps:
        raise ValueError("degenerate triangle in intersection test")
    da = [dot(nb, sub(p, b[0])) / lb for p in a]
    db = [dot(na, sub(p, a[0])) / la for p in b]
    if min(da) > eps or max(da) < -eps or min(db) > eps or max(db) < -eps:
        return False
    if all(abs(x) <= eps for x in da + db):
        return coplanar_overlap(a, b, na, eps)
    return any(edge_hits_triangle((a[i], a[(i + 1) % 3]), b, nb, eps) for i in range(3)) or \
           any(edge_hits_triangle((b[i], b[(i + 1) % 3]), a, na, eps) for i in range(3))
